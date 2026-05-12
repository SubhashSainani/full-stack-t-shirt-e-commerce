import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Page } from '../components/layout/Page';
import { getOrder } from '../api/queries';
import { fallbackImage, money, sizeLabel, statusTone } from '../utils/format';
import type { OrderStatus } from '../types';

const statuses: OrderStatus[] = ['PENDING', 'PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'];

export const OrderDetailPage = () => {
  const { id = '' } = useParams();
  const { data: order, isLoading } = useQuery({ queryKey: ['order', id], queryFn: () => getOrder(id), enabled: Boolean(id) });

  if (isLoading) return <Page><div className="mx-auto max-w-5xl px-4 py-10">Loading order...</div></Page>;
  if (!order) return null;

  const currentIndex = statuses.indexOf(order.status);

  return (
    <Page>
      <section className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        <Link to="/account" className="text-sm font-bold text-brand">Back to account</Link>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label">Order</p>
            <h1 className="mt-2 text-4xl font-black">#{order.id.slice(-8).toUpperCase()}</h1>
          </div>
          <span className={`badge ${statusTone(order.status)}`}>{order.status}</span>
        </div>

        <div className="mt-8 rounded-lg border bg-white p-5 dark:bg-slate-900">
          <div className="grid gap-3 sm:grid-cols-5">
            {statuses.map((status, index) => (
              <div key={status} className="flex items-center gap-2">
                <span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-black ${index <= currentIndex ? 'bg-brand text-white' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>
                  {index + 1}
                </span>
                <span className="text-sm font-bold">{status}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-lg border bg-white dark:bg-slate-900">
          <div className="divide-y">
            {order.items.map((item) => (
              <div key={item.id} className="grid grid-cols-[76px_1fr_auto] gap-4 p-4">
                <img src={item.variant.product.images[0]?.url ?? fallbackImage} alt={item.variant.product.name} className="h-20 w-20 rounded-md object-cover" />
                <div>
                  <p className="font-black">{item.variant.product.name}</p>
                  <p className="text-sm text-slate-500">{item.variant.color} / {sizeLabel(item.variant.size)} x {item.quantity}</p>
                </div>
                <p className="font-black">{money(Number(item.unitPrice) * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between border-t p-5 text-xl font-black">
            <span>Total</span>
            <span>{money(order.totalAmount)}</span>
          </div>
        </div>
      </section>
    </Page>
  );
};

