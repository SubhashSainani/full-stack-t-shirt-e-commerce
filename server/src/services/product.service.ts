import { Prisma, ProductCategory, Size } from '@prisma/client';
import { prisma } from '../utils/prisma';
import { averageRating, normalizeSize, toNumber } from '../utils/format';

const categoryMap: Record<string, ProductCategory> = {
  'Graphic Tees': ProductCategory.GRAPHIC_TEES,
  GRAPHIC_TEES: ProductCategory.GRAPHIC_TEES,
  'Plain Basics': ProductCategory.PLAIN_BASICS,
  PLAIN_BASICS: ProductCategory.PLAIN_BASICS,
  Oversized: ProductCategory.OVERSIZED,
  OVERSIZED: ProductCategory.OVERSIZED,
  Polo: ProductCategory.POLO,
  POLO: ProductCategory.POLO,
  'Long Sleeve': ProductCategory.LONG_SLEEVE,
  LONG_SLEEVE: ProductCategory.LONG_SLEEVE
};

export const listProducts = async (query: {
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: 'price_asc' | 'price_desc' | 'newest' | 'rating';
  page: number;
  limit: number;
}) => {
  const where: Prisma.ProductWhereInput = {
    isActive: true,
    category: query.category ? categoryMap[query.category] : undefined,
    basePrice: {
      gte: query.minPrice,
      lte: query.maxPrice
    },
    variants:
      query.size || query.color
        ? {
            some: {
              size: query.size ? (normalizeSize(query.size) as Size) : undefined,
              color: query.color
            }
          }
        : undefined
  };

  const orderBy: Prisma.ProductOrderByWithRelationInput =
    query.sort === 'price_asc'
      ? { basePrice: 'asc' }
      : query.sort === 'price_desc'
        ? { basePrice: 'desc' }
        : { createdAt: 'desc' };

  const [total, products] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: 'asc' } },
        variants: true,
        reviews: { select: { rating: true } }
      },
      orderBy,
      skip: (query.page - 1) * query.limit,
      take: query.limit
    })
  ]);

  const data = products.map((product) => ({
    ...product,
    basePrice: toNumber(product.basePrice),
    averageRating: averageRating(product.reviews),
    reviewCount: product.reviews.length
  }));

  if (query.sort === 'rating') {
    data.sort((a, b) => b.averageRating - a.averageRating);
  }

  return {
    data,
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      pages: Math.ceil(total / query.limit)
    }
  };
};

