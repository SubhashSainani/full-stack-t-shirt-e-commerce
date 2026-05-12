import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cart } from '../types';

type CartState = {
  cart: Cart | null;
  optimisticCount: number;
  couponCode: string;
  setCart: (cart: Cart | null) => void;
  setCouponCode: (code: string) => void;
  addOptimistic: (quantity: number) => void;
  rollbackOptimistic: (quantity: number) => void;
  clearCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set) => ({
      cart: null,
      optimisticCount: 0,
      couponCode: '',
      setCart: (cart) =>
        set({
          cart,
          optimisticCount: cart?.items.reduce((sum, item) => sum + item.quantity, 0) ?? 0
        }),
      setCouponCode: (couponCode) => set({ couponCode }),
      addOptimistic: (quantity) => set((state) => ({ optimisticCount: state.optimisticCount + quantity })),
      rollbackOptimistic: (quantity) =>
        set((state) => ({ optimisticCount: Math.max(0, state.optimisticCount - quantity) })),
      clearCart: () => set({ cart: null, optimisticCount: 0, couponCode: '' })
    }),
    {
      name: 'threadlab-cart',
      partialize: (state) => ({ optimisticCount: state.optimisticCount, couponCode: state.couponCode })
    }
  )
);

