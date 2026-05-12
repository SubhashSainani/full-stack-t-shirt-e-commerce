import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError, notFound } from '../utils/errors';

export const validateCoupon = asyncHandler(async (req, res) => {
  const { code, subtotal } = req.validated?.body as { code: string; subtotal: number };
  const coupon = await prisma.coupon.findUnique({ where: { code: code.toUpperCase() } });
  const invalid =
    !coupon ||
    !coupon.isActive ||
    (coupon.expiresAt && coupon.expiresAt < new Date()) ||
    (coupon.maxUses !== null && coupon.usedCount >= coupon.maxUses);

  if (invalid) throw new AppError(422, 'Coupon is invalid or expired', 'INVALID_COUPON');
  const discount =
    coupon.discountType === 'PERCENT' ? subtotal * (Number(coupon.value) / 100) : Math.min(Number(coupon.value), subtotal);
  res.json({ code: coupon.code, discountType: coupon.discountType, value: Number(coupon.value), discount });
});

export const listCoupons = asyncHandler(async (_req, res) => {
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  res.json({ data: coupons });
});

export const createCoupon = asyncHandler(async (req, res) => {
  const body = req.validated?.body as {
    code: string;
    discountType: 'PERCENT' | 'FIXED';
    value: number;
    maxUses?: number;
    expiresAt?: string;
    isActive?: boolean;
  };
  const coupon = await prisma.coupon.create({
    data: {
      ...body,
      code: body.code.toUpperCase(),
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined
    }
  });
  res.status(201).json(coupon);
});

export const updateCoupon = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const body = req.validated?.body as Record<string, unknown> & { expiresAt?: string };
  const coupon = await prisma.coupon.update({
    where: { id },
    data: {
      ...body,
      code: typeof body.code === 'string' ? body.code.toUpperCase() : undefined,
      expiresAt: body.expiresAt ? new Date(body.expiresAt) : undefined
    }
  });
  res.json(coupon);
});

export const deleteCoupon = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const coupon = await prisma.coupon.findUnique({ where: { id } });
  if (!coupon) throw notFound('Coupon');
  await prisma.coupon.update({ where: { id }, data: { isActive: false } });
  res.status(204).send();
});

