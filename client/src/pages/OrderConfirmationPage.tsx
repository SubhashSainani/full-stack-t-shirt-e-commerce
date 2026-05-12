import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useEffect } from 'react';
import { Page } from '../components/layout/Page';
import { useCartStore } from '../stores/cartStore';

export const OrderConfirmationPage = () => {
  const [params] = useSearchParams();
  const clearCart = useCartStore((state) => state.clearCart);
  const sessionId = params.get('session_id');

  useEffect(() => {
    clearCart();
  }, [clearCart]);

  return (
    <Page>
      <section className="mx-auto grid min-h-[calc(100vh-14rem)] max-w-3xl place-items-center px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-lg border bg-white p-8 text-center shadow-sm dark:bg-slate-900">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-500" />
          <h1 className="mt-5 text-4xl font-black">Order confirmed</h1>
          <p className="mt-3 text-slate-600 dark:text-slate-300">
            Payment was accepted and your order is moving into the fulfillment queue.
          </p>
          {sessionId && <p className="mt-4 rounded-md bg-slate-50 p-3 text-xs font-semibold text-slate-500 dark:bg-slate-800">Stripe session {sessionId}</p>}
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Link to="/account" className="btn-accent">
              View orders
            </Link>
            <Link to="/shop" className="btn-muted">
              Keep shopping
            </Link>
          </div>
        </div>
      </section>
    </Page>
  );
};
