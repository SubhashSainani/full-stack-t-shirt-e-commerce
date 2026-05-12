import { FormEvent, useState } from 'react';
import { Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { CreditCard, Lock } from 'lucide-react';
import { api } from '../api/client';
import { Page } from '../components/layout/Page';
import { useCartStore } from '../stores/cartStore';
import { money } from '../utils/format';

export const CheckoutPage = () => {
  const cart = useCartStore((state) => state.cart);
  const couponCode = useCartStore((state) => state.couponCode);
  const [loading, setLoading] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    fullName: '',
    line1: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'United States'
  });

  if (!cart?.items.length) return <Navigate to="/shop" replace />;

  const subtotal = cart.items.reduce((sum, item) => sum + Number(item.variant.product.basePrice) * item.quantity, 0);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post<{ url: string }>('/checkout', {
        shippingAddress,
        couponCode: couponCode || undefined
      });
      window.location.assign(data.url);
    } catch {
      toast.error('Could not start checkout');
      setLoading(false);
    }
  };

  return (
    <Page>
      <section className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_380px] lg:px-8">
        <form onSubmit={submit} className="rounded-lg border bg-white p-6 dark:bg-slate-900">
          <p className="label">Checkout</p>
          <h1 className="mt-2 text-3xl font-black">Shipping</h1>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {[
              ['fullName', 'Full name'],
              ['line1', 'Address'],
              ['city', 'City'],
              ['state', 'State'],
              ['postalCode', 'Postal code'],
              ['country', 'Country']
            ].map(([key, label]) => (
              <label key={key} className={key === 'line1' ? 'sm:col-span-2' : ''}>
                <span className="label">{label}</span>
                <input
                  className="input mt-2"
                  value={shippingAddress[key as keyof typeof shippingAddress]}
                  onChange={(event) => setShippingAddress({ ...shippingAddress, [key]: event.target.value })}
                  required
                />
              </label>
            ))}
          </div>
          <button className="btn-accent mt-6 w-full" disabled={loading}>
            <CreditCard className="h-4 w-4" />
            Continue to Stripe
          </button>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm font-semibold text-slate-500">
            <Lock className="h-4 w-4" />
            Secure checkout
          </p>
        </form>

        <aside className="h-fit rounded-lg border bg-white p-6 dark:bg-slate-900">
          <h2 className="text-xl font-black">Order summary</h2>
          <div className="mt-5 divide-y">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-bold">{item.variant.product.name}</p>
                  <p className="text-slate-500">Qty {item.quantity}</p>
                </div>
                <p className="font-black">{money(Number(item.variant.product.basePrice) * item.quantity)}</p>
              </div>
            ))}
          </div>
          {couponCode && <p className="mt-4 rounded-md bg-indigo-50 p-3 text-sm font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-200">{couponCode}</p>}
          <div className="mt-5 flex items-center justify-between text-xl font-black">
            <span>Total</span>
            <span>{money(subtotal)}</span>
          </div>
        </aside>
      </section>
    </Page>
  );
};

