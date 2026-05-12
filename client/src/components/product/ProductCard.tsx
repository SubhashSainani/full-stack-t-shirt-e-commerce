import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import type { Product } from '../../types';
import { categoryLabel, fallbackImage, money } from '../../utils/format';
import { Stars } from './Stars';

export const ProductCard = ({ product }: { product: Product }) => (
  <article className="group overflow-hidden rounded-lg border bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-soft dark:bg-slate-900">
    <Link to={`/products/${product.slug}`} className="block">
      <div className="aspect-[4/5] overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={product.images[0]?.url ?? fallbackImage}
          alt={product.images[0]?.alt ?? product.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold uppercase text-slate-500">{categoryLabel(product.category)}</p>
            <h3 className="mt-1 line-clamp-2 font-bold text-slate-950 dark:text-white">{product.name}</h3>
          </div>
          <p className="font-black">{money(product.basePrice)}</p>
        </div>
        <Stars value={product.averageRating} count={product.reviewCount} />
        <div className="flex items-center justify-between">
          <div className="flex -space-x-1">
            {[...new Map(product.variants.map((variant) => [variant.color, variant])).values()].slice(0, 5).map((variant) => (
              <span
                key={variant.color}
                className="h-5 w-5 rounded-full border-2 border-white dark:border-slate-900"
                style={{ backgroundColor: variant.colorHex }}
                title={variant.color}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1 text-sm font-semibold text-ink dark:text-white">
            <ShoppingBag className="h-4 w-4" />
            View
          </span>
        </div>
      </div>
    </Link>
  </article>
);

