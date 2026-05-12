import type { Category, Cart, Coupon, Order, Product, Size, User } from '../types';
import { api } from './client';

export type ProductFilters = {
  category?: string;
  size?: string;
  color?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
};

export const getProducts = async (filters: ProductFilters) => {
  const { data } = await api.get<{ data: Product[]; pagination: { page: number; pages: number; total: number } }>(
    '/products',
    { params: filters }
  );
  return data;
};

export const getProduct = async (slug: string) => {
  const { data } = await api.get<Product>(`/products/${slug}`);
  return data;
};

export const getCart = async () => {
  const { data } = await api.get<Cart>('/cart');
  return data;
};

export const getOrders = async () => {
  const { data } = await api.get<{ data: Order[] }>('/orders');
  return data.data;
};

export const getOrder = async (id: string) => {
  const { data } = await api.get<Order>(`/orders/${id}`);
  return data;
};

export const getAdminDashboard = async () => {
  const { data } = await api.get<{
    revenue: { today: number; week: number; month: number; allTime: number };
    ordersCount: { today: number; week: number; month: number; allTime: number };
    conversion: number;
    topProducts: Array<{ productId: string; name: string; quantity: number; revenue: number }>;
    lowStockAlerts: Array<{ id: string; sku: string; productName: string; color: string; size: Size; stock: number }>;
  }>('/admin/dashboard');
  return data;
};

export const getAdminProducts = async () => {
  const { data } = await api.get<{ data: Product[] }>('/admin/products');
  return data.data;
};

export const getAdminOrders = async (status?: string) => {
  const { data } = await api.get<{ data: Order[] }>('/admin/orders', { params: { status } });
  return data.data;
};

export const getCoupons = async () => {
  const { data } = await api.get<{ data: Coupon[] }>('/admin/coupons');
  return data.data;
};

export const loginRequest = async (payload: { email: string; password: string }) => {
  const { data } = await api.post<{ user: User; accessToken: string }>('/auth/login', payload);
  return data;
};

export const registerRequest = async (payload: { name: string; email: string; password: string }) => {
  const { data } = await api.post<{ user: User; accessToken: string }>('/auth/register', payload);
  return data;
};

export const categories: Array<{ value: Category; label: string }> = [
  { value: 'GRAPHIC_TEES', label: 'Graphic Tees' },
  { value: 'PLAIN_BASICS', label: 'Plain Basics' },
  { value: 'OVERSIZED', label: 'Oversized' },
  { value: 'POLO', label: 'Polo' },
  { value: 'LONG_SLEEVE', label: 'Long Sleeve' }
];

export const sizes: Size[] = ['XS', 'S', 'M', 'L', 'XL', 'TWO_XL', 'THREE_XL'];

