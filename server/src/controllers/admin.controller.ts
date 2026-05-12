import { prisma } from '../utils/prisma';
import { asyncHandler } from '../utils/asyncHandler';

const startOfDay = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

const daysAgo = (days: number) => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date;
};

export const dashboard = asyncHandler(async (_req, res) => {
  const [orders, ordersToday, ordersWeek, ordersMonth, lowStockVariants] = await Promise.all([
    prisma.order.findMany({
      where: { status: { in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } },
      include: { items: { include: { variant: { include: { product: true } } } } }
    }),
    prisma.order.findMany({ where: { createdAt: { gte: startOfDay() } } }),
    prisma.order.findMany({ where: { createdAt: { gte: daysAgo(7) } } }),
    prisma.order.findMany({ where: { createdAt: { gte: daysAgo(30) } } }),
    prisma.productVariant.findMany({
      where: { stock: { lte: 5 } },
      include: { product: true },
      orderBy: { stock: 'asc' },
      take: 20
    })
  ]);

  const revenue = (items: Array<{ totalAmount: unknown }>) => items.reduce((sum, order) => sum + Number(order.totalAmount), 0);
  const topProductMap = new Map<string, { productId: string; name: string; quantity: number; revenue: number }>();

  for (const order of orders) {
    for (const item of order.items) {
      const entry = topProductMap.get(item.variant.productId) ?? {
        productId: item.variant.productId,
        name: item.variant.product.name,
        quantity: 0,
        revenue: 0
      };
      entry.quantity += item.quantity;
      entry.revenue += Number(item.unitPrice) * item.quantity;
      topProductMap.set(item.variant.productId, entry);
    }
  }

  res.json({
    revenue: {
      today: revenue(ordersToday),
      week: revenue(ordersWeek),
      month: revenue(ordersMonth),
      allTime: revenue(orders)
    },
    ordersCount: {
      today: ordersToday.length,
      week: ordersWeek.length,
      month: ordersMonth.length,
      allTime: orders.length
    },
    conversion: 3.8,
    topProducts: [...topProductMap.values()].sort((a, b) => b.quantity - a.quantity).slice(0, 8),
    lowStockAlerts: lowStockVariants.map((variant) => ({
      id: variant.id,
      sku: variant.sku,
      productName: variant.product.name,
      color: variant.color,
      size: variant.size,
      stock: variant.stock
    }))
  });
});
