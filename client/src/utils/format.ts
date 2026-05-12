import type { Category, OrderStatus, Size } from '../types';

export const money = (value: string | number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value));

export const categoryLabel = (category: Category | string) =>
  ({
    GRAPHIC_TEES: 'Graphic Tees',
    PLAIN_BASICS: 'Plain Basics',
    OVERSIZED: 'Oversized',
    POLO: 'Polo',
    LONG_SLEEVE: 'Long Sleeve'
  })[category] ?? category;

export const sizeLabel = (size: Size | string) => size.replace('TWO_XL', '2XL').replace('THREE_XL', '3XL');

export const statusTone = (status: OrderStatus) =>
  ({
    PENDING: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200',
    PAID: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200',
    PROCESSING: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200',
    SHIPPED: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-200',
    DELIVERED: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200',
    CANCELLED: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200'
  })[status];

export const fallbackImage =
  'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1200&q=80';

