export type Role = 'CUSTOMER' | 'ADMIN';
export type Category = 'GRAPHIC_TEES' | 'PLAIN_BASICS' | 'OVERSIZED' | 'POLO' | 'LONG_SLEEVE';
export type Size = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'TWO_XL' | 'THREE_XL';
export type OrderStatus = 'PENDING' | 'PAID' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED';

export type User = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

export type ProductImage = {
  id: string;
  url: string;
  alt: string;
  sortOrder: number;
};

export type ProductVariant = {
  id: string;
  productId: string;
  size: Size;
  color: string;
  colorHex: string;
  stock: number;
  sku: string;
};

export type Review = {
  id: string;
  rating: number;
  body: string;
  createdAt: string;
  user: Pick<User, 'id' | 'name'>;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  basePrice: number;
  category: Category;
  tags: string[];
  isActive: boolean;
  images: ProductImage[];
  variants: ProductVariant[];
  reviews?: Review[];
  averageRating: number;
  reviewCount: number;
};

export type CartItem = {
  id: string;
  quantity: number;
  variant: ProductVariant & {
    product: Product;
  };
};

export type Cart = {
  id: string;
  userId: string;
  items: CartItem[];
};

export type Order = {
  id: string;
  status: OrderStatus;
  totalAmount: string | number;
  shippingAddress: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: string | number;
    variant: ProductVariant & { product: Product };
  }>;
  user?: User;
};

export type Coupon = {
  id: string;
  code: string;
  discountType: 'PERCENT' | 'FIXED';
  value: string | number;
  maxUses?: number;
  usedCount: number;
  expiresAt?: string;
  isActive: boolean;
};

