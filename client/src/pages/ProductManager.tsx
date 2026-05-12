import { ChangeEvent, FormEvent, useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { ImagePlus, Save, Search, Trash2, UploadCloud } from 'lucide-react';
import { AdminNav } from '../components/admin/AdminNav';
import { Page } from '../components/layout/Page';
import { api } from '../api/client';
import { categories, getAdminProducts, sizes } from '../api/queries';
import { categoryLabel, money, sizeLabel } from '../utils/format';
import type { Category, Product, ProductVariant } from '../types';

const slugify = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const ProductManager = () => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'name' | 'stock'>('name');
  const [selected, setSelected] = useState<string[]>([]);
  const [form, setForm] = useState({
    name: '',
    description: '',
    basePrice: 34,
    category: 'GRAPHIC_TEES' as Category,
    imageUrl: ''
  });

  const { data: products = [] } = useQuery({ queryKey: ['admin-products'], queryFn: getAdminProducts, staleTime: 20_000 });

  const filtered = useMemo(() => {
    const rows = products.filter((product) => product.name.toLowerCase().includes(search.toLowerCase()));
    return rows.sort((a, b) => {
      if (sort === 'stock') {
        const stockA = a.variants.reduce((sum, variant) => sum + variant.stock, 0);
        const stockB = b.variants.reduce((sum, variant) => sum + variant.stock, 0);
        return stockA - stockB;
      }
      return a.name.localeCompare(b.name);
    });
  }, [products, search, sort]);

  const stockMutation = useMutation({
    mutationFn: ({ productId, variantId, stock }: { productId: string; variantId: string; stock: number }) =>
      api.patch(`/admin/products/${productId}/variants/${variantId}`, { stock }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Stock updated');
    },
    onError: () => toast.error('Could not update stock')
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const slug = slugify(form.name);
      const variants = sizes.map((size, index) => ({
        size,
        color: 'Black',
        colorHex: '#111827',
        stock: 12,
        sku: `${slug.toUpperCase().replace(/-/g, '').slice(0, 10)}-BLK-${sizeLabel(size).replace(/[^A-Z0-9]/g, '')}-${index}`
      }));
      await api.post('/admin/products', {
        name: form.name,
        slug,
        description: form.description,
        basePrice: Number(form.basePrice),
        category: form.category,
        tags: ['new'],
        images: form.imageUrl ? [{ url: form.imageUrl, alt: form.name, sortOrder: 0 }] : [],
        variants
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      setForm({ name: '', description: '', basePrice: 34, category: 'GRAPHIC_TEES', imageUrl: '' });
      toast.success('Product created');
    },
    onError: () => toast.error('Could not create product')
  });

  const deactivateMutation = useMutation({
    mutationFn: async (ids: string[]) => Promise.all(ids.map((id) => api.delete(`/admin/products/${id}`))),
    onSuccess: () => {
      setSelected([]);
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Products disabled');
    }
  });

  const uploadImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const payload = new FormData();
    payload.append('image', file);
    try {
      const { data } = await api.post<{ secure_url: string }>('/admin/upload', payload, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm((current) => ({ ...current, imageUrl: data.secure_url }));
      toast.success('Image uploaded');
    } catch {
      toast.error('Upload failed');
    }
  };

  const createProduct = (event: FormEvent) => {
    event.preventDefault();
    createMutation.mutate();
  };

  const firstVariant = (product: Product): ProductVariant | undefined => product.variants[0];

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <AdminNav />
        <div className="mb-8">
          <p className="label">Admin</p>
          <h1 className="mt-2 text-4xl font-black">Products</h1>
        </div>

        <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
          <div className="rounded-lg border bg-white dark:bg-slate-900">
            <div className="flex flex-col gap-3 border-b p-4 md:flex-row md:items-center md:justify-between">
              <label className="relative block md:w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input className="input pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search products" />
              </label>
              <div className="flex gap-2">
                <select className="input" value={sort} onChange={(event) => setSort(event.target.value as 'name' | 'stock')} aria-label="Sort admin products">
                  <option value="name">Name</option>
                  <option value="stock">Low stock</option>
                </select>
                <button className="btn-muted" disabled={!selected.length} onClick={() => deactivateMutation.mutate(selected)}>
                  <Trash2 className="h-4 w-4" />
                  Disable
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-sm">
                <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500 dark:bg-slate-800">
                  <tr>
                    <th className="p-3">Select</th>
                    <th className="p-3">Product</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Variant</th>
                    <th className="p-3">Stock</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map((product) => {
                    const variant = firstVariant(product);
                    return (
                      <tr key={product.id}>
                        <td className="p-3">
                          <input
                            type="checkbox"
                            checked={selected.includes(product.id)}
                            onChange={(event) =>
                              setSelected((current) => (event.target.checked ? [...current, product.id] : current.filter((id) => id !== product.id)))
                            }
                            aria-label={`Select ${product.name}`}
                          />
                        </td>
                        <td className="p-3 font-bold">{product.name}</td>
                        <td className="p-3">{categoryLabel(product.category)}</td>
                        <td className="p-3">{money(product.basePrice)}</td>
                        <td className="p-3">{variant ? `${variant.color} / ${sizeLabel(variant.size)}` : 'No variants'}</td>
                        <td className="p-3">
                          {variant && (
                            <input
                              className="input w-24"
                              type="number"
                              min={0}
                              defaultValue={variant.stock}
                              onBlur={(event) =>
                                stockMutation.mutate({ productId: product.id, variantId: variant.id, stock: Number(event.target.value) })
                              }
                            />
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <form onSubmit={createProduct} className="h-fit rounded-lg border bg-white p-5 dark:bg-slate-900">
            <div className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5" />
              <h2 className="text-xl font-black">Create product</h2>
            </div>
            <div className="mt-5 grid gap-4">
              <label>
                <span className="label">Name</span>
                <input className="input mt-2" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              </label>
              <label>
                <span className="label">Description</span>
                <textarea className="input mt-2 min-h-28" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label>
                  <span className="label">Price</span>
                  <input className="input mt-2" type="number" min={1} value={form.basePrice} onChange={(event) => setForm({ ...form, basePrice: Number(event.target.value) })} />
                </label>
                <label>
                  <span className="label">Category</span>
                  <select className="input mt-2" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value as Category })}>
                    {categories.map((category) => (
                      <option key={category.value} value={category.value}>
                        {category.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
              <label className="grid cursor-pointer place-items-center rounded-lg border border-dashed p-6 text-center">
                <UploadCloud className="h-8 w-8 text-brand" />
                <span className="mt-2 text-sm font-bold">Upload image</span>
                <input type="file" accept="image/*" className="sr-only" onChange={uploadImage} />
              </label>
              {form.imageUrl && <img src={form.imageUrl} alt="" className="h-32 w-full rounded-md object-cover" />}
            </div>
            <button className="btn-accent mt-5 w-full" disabled={createMutation.isPending}>
              <Save className="h-4 w-4" />
              Save product
            </button>
          </form>
        </div>
      </section>
    </Page>
  );
};

