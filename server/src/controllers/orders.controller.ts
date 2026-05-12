import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError, notFound } from '../utils/errors';

const orderInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: { include: { images: { orderBy: { sortOrder: 'asc' as const }, take: 1 } } }
        }
      }
    }
  }
};

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.user!.id },
    include: orderInclude,
    orderBy: { createdAt: 'desc' }
  });
  res.json({ data: orders });
});

export const getOrder = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const order = await prisma.order.findUnique({ where: { id }, include: orderInclude });
  if (!order) throw notFound('Order');
  if (order.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
    throw new AppError(403, 'You can only view your own orders', 'FORBIDDEN');
  }
  res.json(order);
});

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.validated?.params as { id: string };
  const { status } = req.validated?.body as { status: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' };
  const order = await prisma.order.update({ where: { id }, data: { status }, include: orderInclude });
  res.json(order);
});

export const listAdminOrders = asyncHandler(async (req, res) => {
  const query = req.validated?.query as { status?: 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' };
  const orders = await prisma.order.findMany({
    where: { status: query.status },
    include: { ...orderInclude, user: { select: { id: true, name: true, email: true } } },
    orderBy: { createdAt: 'desc' }
  });
  res.json({ data: orders });
});
