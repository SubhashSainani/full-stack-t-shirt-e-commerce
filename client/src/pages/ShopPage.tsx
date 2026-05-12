import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Page } from '../components/layout/Page';
import { FilterSidebar } from '../components/product/FilterSidebar';
import { ProductCard } from '../components/product/ProductCard';
import { SkeletonGrid } from '../components/product/SkeletonGrid';
import { getProducts, type ProductFilters } from '../api/queries';

export const ShopPage = () => {
  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<ProductFilters>({
    category: searchParams.get('category') ?? undefined,
    sort: searchParams.get('sort') ?? 'newest',
    page: 1,
    limit: 12
  });
  const [filtersOpen, setFiltersOpen] = useState(false);

  const queryKey = useMemo(() => ['products', filters], [filters]);
  const { data, isLoading } = useQuery({
    queryKey,
    queryFn: () => getProducts(filters),
    staleTime: 30_000
  });

  return (
    <Page>
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 border-b pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="label">Shop</p>
            <h1 className="mt-2 text-4xl font-black">T-shirts</h1>
          </div>
          <div className="flex gap-2">
            <button className="btn-muted lg:hidden" onClick={() => setFiltersOpen((open) => !open)}>
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
            <select className="input min-w-44" value={filters.sort} onChange={(event) => setFilters({ ...filters, sort: event.target.value, page: 1 })} aria-label="Sort products">
              <option value="newest">Newest</option>
              <option value="rating">Top rated</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
            </select>
          </div>
        </div>

        <div className="grid gap-8 py-8 lg:grid-cols-[260px_1fr]">
          <div className={`${filtersOpen ? 'block' : 'hidden'} lg:block`}>
            <FilterSidebar filters={filters} setFilters={setFilters} />
          </div>

          <div>
            {isLoading ? (
              <SkeletonGrid />
            ) : data?.data.length ? (
              <>
                <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
                  {data.data.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
                <div className="mt-8 flex items-center justify-center gap-2">
                  <button
                    className="btn-muted"
                    disabled={(filters.page ?? 1) <= 1}
                    onClick={() => setFilters({ ...filters, page: Math.max(1, (filters.page ?? 1) - 1) })}
                  >
                    Previous
                  </button>
                  <span className="text-sm font-semibold text-slate-500">
                    Page {data.pagination.page} of {Math.max(data.pagination.pages, 1)}
                  </span>
                  <button
                    className="btn-muted"
                    disabled={(filters.page ?? 1) >= data.pagination.pages}
                    onClick={() => setFilters({ ...filters, page: (filters.page ?? 1) + 1 })}
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <div className="grid min-h-80 place-items-center rounded-lg border bg-white text-center dark:bg-slate-900">
                <div>
                  <p className="text-xl font-black">No products found</p>
                  <button className="btn-accent mt-4" onClick={() => setFilters({ sort: 'newest', page: 1, limit: 12 })}>
                    Clear filters
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
};

