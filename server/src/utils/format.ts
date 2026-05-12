import { Prisma } from '@prisma/client';

export const toNumber = (value: Prisma.Decimal | number | string) => Number(value);

export const averageRating = (reviews: Array<{ rating: number }>) => {
  if (!reviews.length) return 0;
  return Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1));
};

export const normalizeSize = (size?: string) => {
  if (!size) return undefined;
  if (size === '2XL') return 'TWO_XL';
  if (size === '3XL') return 'THREE_XL';
  return size;
};

export const displaySize = (size: string) => size.replace('TWO_XL', '2XL').replace('THREE_XL', '3XL');

