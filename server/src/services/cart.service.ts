import type { Prisma, PrismaClient } from '@prisma/client';
import { AppError, notFound } from '../utils/errors';

export type CartDb = Pick<PrismaClient, 'cart' | 'cartItem' | 'productVariant'>;

const cartInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' as const }, take: 1 }
            }
          }
        }
      }
    },
    orderBy: { id: 'asc' as const }
  }
};

export const getOrCreateCart = async (db: CartDb, userId: string) => {
  const cart = await db.cart.findUnique({ where: { userId }, include: cartInclude });
  if (cart) return cart;
  return db.cart.create({ data: { userId }, include: cartInclude });
};

export const addCartItem = async (
  db: CartDb,
  input: { userId: string; variantId: string; quantity: number }
) => {
  const cart = await getOrCreateCart(db, input.userId);
  const variant = await db.productVariant.findUnique({ where: { id: input.variantId } });
  if (!variant) throw notFound('Variant');
  if (variant.stock < input.quantity) throw new AppError(409, 'Not enough stock for selected variant', 'INSUFFICIENT_STOCK');

  await db.cartItem.upsert({
    where: { cartId_variantId: { cartId: cart.id, variantId: input.variantId } },
    update: { quantity: { increment: input.quantity } },
    create: { cartId: cart.id, variantId: input.variantId, quantity: input.quantity }
  });

  return getOrCreateCart(db, input.userId);
};

export const updateCartItem = async (
  db: CartDb,
  input: { userId: string; itemId: string; quantity: number }
) => {
  const cart = await getOrCreateCart(db, input.userId);
  const item = (await db.cartItem.findFirst({
    where: { id: input.itemId, cartId: cart.id },
    include: { variant: true }
  } as Prisma.CartItemFindFirstArgs)) as { id: string; variant: { stock: number } } | null;

  if (!item) throw notFound('Cart item');
  if (item.variant.stock < input.quantity) throw new AppError(409, 'Not enough stock for selected variant', 'INSUFFICIENT_STOCK');

  if (input.quantity <= 0) {
    await db.cartItem.delete({ where: { id: input.itemId } });
  } else {
    await db.cartItem.update({ where: { id: input.itemId }, data: { quantity: input.quantity } });
  }

  return getOrCreateCart(db, input.userId);
};

export const removeCartItem = async (db: CartDb, input: { userId: string; itemId: string }) => {
  const cart = await getOrCreateCart(db, input.userId);
  const item = await db.cartItem.findFirst({ where: { id: input.itemId, cartId: cart.id } });
  if (!item) throw notFound('Cart item');
  await db.cartItem.delete({ where: { id: input.itemId } });
  return getOrCreateCart(db, input.userId);
};
