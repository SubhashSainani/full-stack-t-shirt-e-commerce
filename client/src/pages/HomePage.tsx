import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw, ShieldCheck, Truck } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Page } from '../components/layout/Page';
import { ProductCard } from '../components/product/ProductCard';
import { getProducts, categories } from '../api/queries';
import { SkeletonGrid } from '../components/product/SkeletonGrid';

const trustBadges = [
  { icon: Truck, title: 'Free shipping', text: 'Orders over $75' },
  { icon: RotateCcw, title: 'Easy returns', text: '30-day window' },
  { icon: ShieldCheck, title: 'Secure payment', text: 'Stripe checkout' }
];

const collectionImages = [
  'https://images.unsplash.com/photo-1503341504253-dff4815485f1?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1562157873-818bc0726f68?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1523398002811-999ca8dec234?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1527719327859-c6ce80353573?auto=format&fit=crop&w=900&q=80'
];

export const HomePage = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['products', 'home-best-sellers'],
    queryFn: () => getProducts({ sort: 'rating', limit: 8 }),
    staleTime: 60_000
  });

  return (
    <Page>
      <section className="relative min-h-[560px] overflow-hidden bg-slate-950 text-white">
        <img
          src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=1800&q=85"
          alt="Premium black and white t-shirts on hangers"
          className="absolute inset-0 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-950/70 to-transparent" />
        <div className="relative mx-auto flex min-h-[560px] max-w-7xl items-center px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-bold uppercase tracking-[0.24em] text-indigo-200">Custom t-shirts</p>
            <h1 className="mt-4 text-5xl font-black leading-tight sm:text-6xl lg:text-7xl">ThreadLab</h1>
            <p className="mt-5 max-w-xl text-lg text-slate-200">
              Graphic tees, refined basics, oversized cuts, polos, and long sleeves made for everyday rotation.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/shop" className="btn-accent">
                Shop collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="btn-muted border-white/20 bg-white/10 text-white hover:bg-white/20">
                Create account
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-3">
          {trustBadges.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-center gap-3 rounded-lg border bg-white p-4 dark:bg-slate-900">
              <span className="grid h-11 w-11 place-items-center rounded-md bg-slate-100 dark:bg-slate-800">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-black">{title}</p>
                <p className="text-sm text-slate-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="label">Collections</p>
            <h2 className="mt-2 text-3xl font-black">Find your fit</h2>
          </div>
          <Link to="/shop" className="hidden text-sm font-bold text-brand sm:inline-flex">
            View all
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {categories.map((category, index) => (
            <Link
              key={category.value}
              to={`/shop?category=${category.value}`}
              className="group relative min-h-56 overflow-hidden rounded-lg bg-slate-900"
            >
              <img src={collectionImages[index]} alt={category.label} className="absolute inset-0 h-full w-full object-cover opacity-75 transition group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 to-transparent" />
              <div className="absolute bottom-0 p-4 text-white">
                <p className="text-lg font-black">{category.label}</p>
                <p className="mt-1 text-sm text-slate-200">Shop now</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white py-16 dark:bg-slate-900/40">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <p className="label">Best sellers</p>
              <h2 className="mt-2 text-3xl font-black">Most worn this week</h2>
            </div>
            <Link to="/shop?sort=rating" className="text-sm font-bold text-brand">
              Shop best sellers
            </Link>
          </div>
          {isLoading ? (
            <SkeletonGrid count={4} />
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
              {data?.data.slice(0, 4).map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </div>
      </section>
    </Page>
  );
};
