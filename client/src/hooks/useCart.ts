import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { api } from '../api/client';
import { getCart } from '../api/queries';
import { useAuthStore } from '../stores/authStore';
import { useCartStore } from '../stores/cartStore';
import { useUiStore } from '../stores/uiStore';
import type { Cart } from '../types';

export const useCart = () => {
  const user = useAuthStore((state) => state.user);
  const setCart = useCartStore((state) => state.setCart);

  return useQuery({
    queryKey: ['cart', user?.id],
    queryFn: async () => {
      const cart = await getCart();
      setCart(cart);
      return cart;
    },
    enabled: Boolean(user),
    staleTime: 30_000
  });
};

export const useAddToCart = () => {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const addOptimistic = useCartStore((state) => state.addOptimistic);
  const rollbackOptimistic = useCartStore((state) => state.rollbackOptimistic);
  const setCart = useCartStore((state) => state.setCart);
  const openCart = useUiStore((state) => state.openCart);

  return useMutation({
    mutationFn: async (payload: { variantId: string; quantity: number }) => {
      if (!user) throw new Error('Please sign in to add items to your cart.');
      addOptimistic(payload.quantity);
      const { data } = await api.post<Cart>('/cart/items', payload);
      return { cart: data, quantity: payload.quantity };
    },
    onSuccess: ({ cart }) => {
      setCart(cart);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Added to cart');
      openCart();
    },
    onError: (error, variables) => {
      rollbackOptimistic(variables.quantity);
      toast.error(error instanceof Error ? error.message : 'Could not add item');
    }
  });
};

