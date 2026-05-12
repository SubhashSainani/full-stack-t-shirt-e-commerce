import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { createCheckoutSession } from '../services/checkout.service';

export const checkout = asyncHandler(async (req, res) => {
  const body = req.validated?.body as { shippingAddress: unknown; couponCode?: string };
  const session = await createCheckoutSession(prisma, {
    userId: req.user!.id,
    shippingAddress: body.shippingAddress,
    couponCode: body.couponCode
  });
  res.status(201).json(session);
});

