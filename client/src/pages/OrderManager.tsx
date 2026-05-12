import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AdminNav } from '../components/admin/AdminNav';
import { Page } from '../components/layout/Page';
import { api } from '../api/client';
import { getAdminOrders } from '../api/queries';
import { money, statusTone } from '../utils/format';
import type { OrderStatus } from '../types';

const statuses: OrderStatus[] = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];

export const OrderManager = () => {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<OrderStatus | ''>('');
  const { data: orders = [], isLoading } = useQuery({
    queryKey: ['admin-orders', status],
    queryFn: () => getAdminOrders(status || undefined),
    staleTime: 20_000
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) => api.patch(`/admin/orders/${id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order updated');
    },
    onError: () => toast.error('Could not update order')
  });

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminNav />
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label">Admin</p>
            <h1 className="mt-2 text-4xl font-black">Orders</h1>
          </div>
          <select className="input max-w-56" value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | '')} aria-label="Filter orders by status">
            <option value="">All statuses</option>
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto rounded-lg border bg-white dark:bg-slate-900">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
              <tr>
                <th className="p-4">Order</th>
                <th className="p-4">Customer</th>
                <th className="p-4">Date</th>
                <th className="p-4">Items</th>
                <th className="p-4">Total</th>
                <th className="p-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {isLoading ? (
                <tr>
                  <td className="p-4" colSpan={6}>Loading orders...</td>
                </tr>
              ) : orders.length ? (
                orders.map((order) => (
                  <tr key={order.id}>
                    <td className="p-4 font-black">#{order.id.slice(-8).toUpperCase()}</td>
                    <td className="p-4">
                      <p className="font-bold">{order.user?.name}</p>
                      <p className="text-slate-500">{order.user?.email}</p>
                    </td>
                    <td className="p-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                    <td className="p-4">{order.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                    <td className="p-4 font-black">{money(order.totalAmount)}</td>
                    <td className="p-4">
                      <select
                        className={`rounded-md border px-3 py-2 text-xs font-black ${statusTone(order.status)}`}
                        value={order.status}
                        onChange={(event) => updateMutation.mutate({ id: order.id, status: event.target.value as OrderStatus })}
                        aria-label={`Update ${order.id} status`}
                      >
                        {statuses.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-4" colSpan={6}>No orders found.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </Page>
  );
};

