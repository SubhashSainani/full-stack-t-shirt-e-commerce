import Stripe from 'stripe';
import type { PrismaClient } from '@prisma/client';
import { env } from '../config/env';
import { AppError } from '../utils/errors';

const stripe = new Stripe(env.STRIPE_SECRET_KEY);

export const createCheckoutSession = async (
  db: PrismaClient,
  input: { userId: string; shippingAddress: unknown; couponCode?: string }
) => {
  const cart = await db.cart.findUnique({
    where: { userId: input.userId },
    include: {
      items: {
        include: {
          variant: {
            include: {
              product: { include: { images: { orderBy: { sortOrder: 'asc' }, take: 1 } } }
            }
          }
        }
      },
      user: true
    }
  });

  if (!cart || cart.items.length === 0) {
    throw new AppError(400, 'Cart is empty', 'EMPTY_CART');
  }

  for (const item of cart.items) {
    if (item.variant.stock < item.quantity) {
      throw new AppError(409, `${item.variant.product.name} is low on stock`, 'INSUFFICIENT_STOCK');
    }
  }

  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.variant.product.basePrice) * item.quantity, 0);
  let discount = 0;

  if (input.couponCode) {
    const coupon = await db.coupon.findUnique({ where: { code: input.couponCode.toUpperCase() } });
    const invalid =
      !coupon ||
      !coupon.isActive ||
      (coupon.expiresAt && coupon.expiresAt < new Date()) ||
      (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses);

    if (invalid) throw new AppError(422, 'Coupon is invalid or expired', 'INVALID_COUPON');
    discount =
      coupon.discountType === 'PERCENT' ? subtotal * (Number(coupon.value) / 100) : Math.min(Number(coupon.value), subtotal);
  }

  const totalAmount = Math.max(0, subtotal - discount);

  const order = await db.order.create({
    data: {
      userId: input.userId,
      shippingAddress: input.shippingAddress as object,
      totalAmount,
      items: {
        create: cart.items.map((item) => ({
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.variant.product.basePrice
        }))
      }
    },
    include: { items: true }
  });

  let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
  if (input.couponCode && discount > 0) {
    const stripeCoupon = await stripe.coupons.create({
      name: input.couponCode.toUpperCase(),
      duration: 'once',
      ...(discount >= subtotal
        ? { percent_off: 100 }
        : { amount_off: Math.round(discount * 100), currency: 'usd' })
    });
    discounts = [{ coupon: stripeCoupon.id }];
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: cart.user.email,
    success_url: env.STRIPE_SUCCESS_URL,
    cancel_url: env.STRIPE_CANCEL_URL,
    metadata: {
      orderId: order.id,
      userId: input.userId,
      couponCode: input.couponCode ?? ''
    },
    line_items: cart.items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(Number(item.variant.product.basePrice) * 100),
        product_data: {
          name: item.variant.product.name,
          description: `${item.variant.color} / ${item.variant.size}`,
          images: item.variant.product.images[0]?.url ? [item.variant.product.images[0].url] : undefined
        }
      }
    })),
    discounts
  });

  await db.order.update({
    where: { id: order.id },
    data: { stripeSessionId: session.id }
  });

  return { orderId: order.id, sessionId: session.id, url: session.url };
};

export const handlePaidOrder = async (db: PrismaClient, session: Stripe.Checkout.Session) => {
  const orderId = session.metadata?.orderId;
  if (!orderId) return;

  await db.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: orderId }, include: { items: true } });
    if (!order || order.status === 'PAID') return;

    await tx.order.update({
      where: { id: order.id },
      data: { status: 'PAID', stripeSessionId: session.id }
    });

    await Promise.all(
      order.items.map((item) =>
        tx.productVariant.update({
          where: { id: item.variantId },
          data: { stock: { decrement: item.quantity } }
        })
      )
    );

    if (session.metadata?.couponCode) {
      await tx.coupon
        .update({
          where: { code: session.metadata.couponCode },
          data: { usedCount: { increment: 1 } }
        })
        .catch(() => undefined);
    }

    await tx.cartItem.deleteMany({ where: { cart: { userId: order.userId } } });
  });
};
