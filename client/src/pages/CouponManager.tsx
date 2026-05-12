import { FormEvent, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Power } from 'lucide-react';
import { AdminNav } from '../components/admin/AdminNav';
import { Page } from '../components/layout/Page';
import { api } from '../api/client';
import { getCoupons } from '../api/queries';

export const CouponManager = () => {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    code: '',
    discountType: 'PERCENT',
    value: 15,
    maxUses: 100,
    expiresAt: '2027-01-01T00:00:00.000Z'
  });

  const { data: coupons = [] } = useQuery({ queryKey: ['coupons'], queryFn: getCoupons, staleTime: 30_000 });

  const createMutation = useMutation({
    mutationFn: () => api.post('/admin/coupons', { ...form, code: form.code.toUpperCase() }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      setForm({ code: '', discountType: 'PERCENT', value: 15, maxUses: 100, expiresAt: '2027-01-01T00:00:00.000Z' });
      toast.success('Coupon created');
    },
    onError: () => toast.error('Could not create coupon')
  });

  const disableMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/admin/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coupons'] });
      toast.success('Coupon disabled');
    }
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate();
  };

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminNav />
        <div className="mb-8">
          <p className="label">Admin</p>
          <h1 className="mt-2 text-4xl font-black">Coupons</h1>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <form onSubmit={submit} className="h-fit rounded-lg border bg-white p-5 dark:bg-slate-900">
            <h2 className="text-xl font-black">Create coupon</h2>
            <div className="mt-5 grid gap-4">
              <label>
                <span className="label">Code</span>
                <input className="input mt-2 uppercase" value={form.code} onChange={(event) => setForm({ ...form, code: event.target.value.toUpperCase() })} required />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="label">Type</span>
                  <select className="input mt-2" value={form.discountType} onChange={(event) => setForm({ ...form, discountType: event.target.value })}>
                    <option value="PERCENT">Percent</option>
                    <option value="FIXED">Fixed</option>
                  </select>
                </label>
                <label>
                  <span className="label">Value</span>
                  <input className="input mt-2" type="number" min={1} value={form.value} onChange={(event) => setForm({ ...form, value: Number(event.target.value) })} />
                </label>
              </div>
              <label>
                <span className="label">Max uses</span>
                <input className="input mt-2" type="number" min={1} value={form.maxUses} onChange={(event) => setForm({ ...form, maxUses: Number(event.target.value) })} />
              </label>
              <label>
                <span className="label">Expires</span>
                <input className="input mt-2" value={form.expiresAt} onChange={(event) => setForm({ ...form, expiresAt: event.target.value })} />
              </label>
            </div>
            <button className="btn-accent mt-5 w-full" disabled={createMutation.isPending}>
              <Plus className="h-4 w-4" />
              Add coupon
            </button>
          </form>

          <div className="overflow-x-auto rounded-lg border bg-white dark:bg-slate-900">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
                <tr>
                  <th className="p-4">Code</th>
                  <th className="p-4">Discount</th>
                  <th className="p-4">Usage</th>
                  <th className="p-4">Expires</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {coupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td className="p-4 font-black">{coupon.code}</td>
                    <td className="p-4">
                      {Number(coupon.value)}
                      {coupon.discountType === 'PERCENT' ? '%' : ' off'}
                    </td>
                    <td className="p-4">
                      {coupon.usedCount}
                      {coupon.maxUses ? ` / ${coupon.maxUses}` : ''}
                    </td>
                    <td className="p-4">{coupon.expiresAt ? new Date(coupon.expiresAt).toLocaleDateString() : 'Never'}</td>
                    <td className="p-4">
                      <span className={`badge ${coupon.isActive ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}`}>
                        {coupon.isActive ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="p-4">
                      <button className="btn-muted h-9 w-9 px-0" onClick={() => disableMutation.mutate(coupon.id)} disabled={!coupon.isActive} aria-label={`Disable ${coupon.code}`}>
                        <Power className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </Page>
  );
};

