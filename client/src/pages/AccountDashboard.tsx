import { Link } from 'react-router-dom';
import { Package, Settings, MapPin } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Page } from '../components/layout/Page';
import { getOrders } from '../api/queries';
import { useAuthStore } from '../stores/authStore';
import { money, statusTone } from '../utils/format';

export const AccountDashboard = () => {
  const user = useAuthStore((state) => state.user);
  const { data: orders = [], isLoading } = useQuery({ queryKey: ['orders'], queryFn: getOrders, staleTime: 30_000 });

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="label">Account</p>
          <h1 className="mt-2 text-4xl font-black">Hi, {user?.name}</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
          <div className="rounded-lg border bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3 border-b p-5">
              <Package className="h-5 w-5" />
              <h2 className="text-xl font-black">Order history</h2>
            </div>
            {isLoading ? (
              <div className="space-y-3 p-5">
                <div className="h-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                <div className="h-16 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
              </div>
            ) : orders.length ? (
              <div className="divide-y">
                {orders.map((order) => (
                  <Link key={order.id} to={`/orders/${order.id}`} className="grid gap-3 p-5 transition hover:bg-slate-50 dark:hover:bg-slate-800 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                    <div>
                      <p className="font-black">Order #{order.id.slice(-8).toUpperCase()}</p>
                      <p className="text-sm text-slate-500">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`badge ${statusTone(order.status)}`}>{order.status}</span>
                    <p className="font-black">{money(order.totalAmount)}</p>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="p-5 text-slate-500">
                <p>No orders yet.</p>
                <Link to="/shop" className="btn-accent mt-4">
                  Start shopping
                </Link>
              </div>
            )}
          </div>

          <aside className="space-y-6">
            <section className="rounded-lg border bg-white p-5 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <MapPin className="h-5 w-5" />
                <h2 className="text-xl font-black">Address book</h2>
              </div>
              <div className="mt-4 rounded-md bg-slate-50 p-4 text-sm text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <p className="font-bold text-slate-950 dark:text-white">Default shipping</p>
                <p className="mt-1">Saved at checkout after the first order.</p>
              </div>
            </section>
            <section className="rounded-lg border bg-white p-5 dark:bg-slate-900">
              <div className="flex items-center gap-3">
                <Settings className="h-5 w-5" />
                <h2 className="text-xl font-black">Profile</h2>
              </div>
              <div className="mt-4 grid gap-3 text-sm">
                <div>
                  <p className="label">Name</p>
                  <p className="font-semibold">{user?.name}</p>
                </div>
                <div>
                  <p className="label">Email</p>
                  <p className="font-semibold">{user?.email}</p>
                </div>
              </div>
            </section>
          </aside>
        </div>
      </section>
    </Page>
  );
};

