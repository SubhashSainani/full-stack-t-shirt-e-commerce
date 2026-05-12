import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, DollarSign, Package, ShoppingCart, TrendingUp } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AdminNav } from '../components/admin/AdminNav';
import { Page } from '../components/layout/Page';
import { getAdminDashboard } from '../api/queries';
import { money, sizeLabel } from '../utils/format';

const kpiIcons = {
  today: DollarSign,
  month: TrendingUp,
  orders: ShoppingCart,
  conversion: Package
};

export const AdminDashboard = () => {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: getAdminDashboard, staleTime: 30_000 });

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminNav />
        <div className="mb-8">
          <p className="label">Admin</p>
          <h1 className="mt-2 text-4xl font-black">Dashboard</h1>
        </div>

        {isLoading || !data ? (
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="h-32 animate-pulse rounded-lg bg-slate-200 dark:bg-slate-800" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid gap-4 md:grid-cols-4">
              {[
                { icon: kpiIcons.today, label: 'Revenue today', value: money(data.revenue.today) },
                { icon: kpiIcons.month, label: 'Revenue month', value: money(data.revenue.month) },
                { icon: kpiIcons.orders, label: 'Orders week', value: data.ordersCount.week.toString() },
                { icon: kpiIcons.conversion, label: 'Conversion', value: `${data.conversion}%` }
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-lg border bg-white p-5 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <p className="label">{label}</p>
                    <Icon className="h-5 w-5 text-brand" />
                  </div>
                  <p className="mt-4 text-3xl font-black">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px]">
              <section className="rounded-lg border bg-white p-5 dark:bg-slate-900">
                <h2 className="text-xl font-black">Top products</h2>
                <div className="mt-5 h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data.topProducts}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" tick={{ fontSize: 11 }} interval={0} angle={-18} textAnchor="end" height={80} />
                      <YAxis />
                      <Tooltip formatter={(value) => [value, 'Units']} />
                      <Bar dataKey="quantity" fill="#6366F1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section className="rounded-lg border bg-white p-5 dark:bg-slate-900">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-amber-500" />
                  <h2 className="text-xl font-black">Low stock</h2>
                </div>
                <div className="mt-5 space-y-3">
                  {data.lowStockAlerts.length ? (
                    data.lowStockAlerts.map((item) => (
                      <div key={item.id} className="rounded-md border p-3">
                        <p className="font-bold">{item.productName}</p>
                        <p className="text-sm text-slate-500">
                          {item.color} / {sizeLabel(item.size)} / {item.sku}
                        </p>
                        <p className="mt-2 text-sm font-black text-amber-600">{item.stock} left</p>
                      </div>
                    ))
                  ) : (
                    <p className="text-sm text-slate-500">No low-stock variants.</p>
                  )}
                </div>
              </section>
            </div>
          </>
        )}
      </section>
    </Page>
  );
};
