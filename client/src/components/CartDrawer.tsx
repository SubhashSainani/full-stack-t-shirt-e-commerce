import { Link } from 'react-router-dom';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../api/client';
import { useCartStore } from '../stores/cartStore';
import { useUiStore } from '../stores/uiStore';
import { fallbackImage, money, sizeLabel } from '../utils/format';
import type { Cart } from '../types';

export const CartDrawer = () => {
  const queryClient = useQueryClient();
  const open = useUiStore((state) => state.cartOpen);
  const closeCart = useUiStore((state) => state.closeCart);
  const cart = useCartStore((state) => state.cart);
  const setCart = useCartStore((state) => state.setCart);
  const couponCode = useCartStore((state) => state.couponCode);
  const setCouponCode = useCartStore((state) => state.setCouponCode);

  const subtotal = cart?.items.reduce((sum, item) => sum + Number(item.variant.product.basePrice) * item.quantity, 0) ?? 0;

  const updateMutation = useMutation({
    mutationFn: async ({ id, quantity }: { id: string; quantity: number }) => {
      const { data } = await api.patch<Cart>(`/cart/items/${id}`, { quantity });
      return data;
    },
    onSuccess: (data) => {
      setCart(data);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
    },
    onError: () => toast.error('Could not update cart')
  });

  const removeMutation = useMutation({
    mutationFn: async (id: string) => {
      const { data } = await api.delete<Cart>(`/cart/items/${id}`);
      return data;
    },
    onSuccess: (data) => {
      setCart(data);
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      toast.success('Removed from cart');
    },
    onError: () => toast.error('Could not remove item')
  });

  const validateCoupon = async () => {
    if (!couponCode.trim()) return;
    try {
      const { data } = await api.post('/coupons/validate', { code: couponCode, subtotal });
      toast.success(`${data.code} applied`);
    } catch {
      toast.error('Coupon is not valid');
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 overflow-hidden" role="dialog" aria-modal="true" aria-label="Shopping cart">
          <motion.button
            className="absolute inset-0 bg-slate-950/40"
            onClick={closeCart}
            aria-label="Close cart"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <div className="absolute inset-y-0 right-0 flex max-w-full pl-8">
            <motion.div
              className="flex w-screen max-w-md flex-col bg-white shadow-xl dark:bg-slate-950"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
            >
                <div className="flex items-center justify-between border-b p-4">
                  <h2 className="text-lg font-black">Cart</h2>
                  <button className="btn-muted h-9 w-9 px-0" onClick={closeCart} aria-label="Close cart">
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                  {!cart?.items.length ? (
                    <div className="grid h-full place-items-center text-center">
                      <div>
                        <p className="text-lg font-black">Your cart is empty</p>
                        <Link to="/shop" className="btn-accent mt-4" onClick={closeCart}>
                          Shop tees
                        </Link>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {cart.items.map((item) => (
                        <div key={item.id} className="grid grid-cols-[80px_1fr] gap-3 rounded-lg border p-3">
                          <img
                            src={item.variant.product.images[0]?.url ?? fallbackImage}
                            alt={item.variant.product.name}
                            className="h-24 w-20 rounded-md object-cover"
                          />
                          <div className="min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="line-clamp-1 font-bold">{item.variant.product.name}</p>
                                <p className="text-sm text-slate-500">
                                  {item.variant.color} / {sizeLabel(item.variant.size)}
                                </p>
                              </div>
                              <button className="rounded-md p-1 text-slate-500 hover:text-rose-600" onClick={() => removeMutation.mutate(item.id)} aria-label="Remove item">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                            <div className="mt-4 flex items-center justify-between">
                              <div className="flex items-center rounded-md border">
                                <button className="grid h-8 w-8 place-items-center" onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity - 1 })} aria-label="Decrease quantity">
                                  <Minus className="h-4 w-4" />
                                </button>
                                <span className="grid h-8 w-8 place-items-center text-sm font-bold">{item.quantity}</span>
                                <button className="grid h-8 w-8 place-items-center" onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity + 1 })} aria-label="Increase quantity">
                                  <Plus className="h-4 w-4" />
                                </button>
                              </div>
                              <p className="font-black">{money(Number(item.variant.product.basePrice) * item.quantity)}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <input className="input" value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder="Coupon code" />
                    <button className="btn-muted" onClick={validateCoupon}>
                      Apply
                    </button>
                  </div>
                  <div className="mt-4 flex items-center justify-between text-lg font-black">
                    <span>Subtotal</span>
                    <span>{money(subtotal)}</span>
                  </div>
                  <Link to="/checkout" className="btn-accent mt-4 w-full" onClick={closeCart}>
                    Checkout
                  </Link>
                </div>
            </motion.div>
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};
