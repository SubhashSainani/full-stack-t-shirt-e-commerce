import { categories, sizes } from '../../api/queries';
import type { ProductFilters } from '../../api/queries';
import { sizeLabel } from '../../utils/format';

const colors = ['Black', 'White', 'Indigo', 'Navy', 'Olive', 'Sage', 'Cream', 'Charcoal'];
const swatches: Record<string, string> = {
  Black: '#111827',
  White: '#F9FAFB',
  Indigo: '#6366F1',
  Navy: '#0F172A',
  Olive: '#556B2F',
  Sage: '#86A873',
  Cream: '#FEF3C7',
  Charcoal: '#374151'
};

export const FilterSidebar = ({
  filters,
  setFilters
}: {
  filters: ProductFilters;
  setFilters: (filters: ProductFilters) => void;
}) => (
  <aside className="space-y-6">
    <section>
      <h2 className="label">Category</h2>
      <div className="mt-3 grid gap-2">
        {categories.map((category) => (
          <button
            key={category.value}
            className={`rounded-md px-3 py-2 text-left text-sm font-semibold ${
              filters.category === category.value ? 'bg-ink text-white dark:bg-white dark:text-ink' : 'bg-white dark:bg-slate-900'
            }`}
            onClick={() => setFilters({ ...filters, category: filters.category === category.value ? undefined : category.value, page: 1 })}
          >
            {category.label}
          </button>
        ))}
      </div>
    </section>

    <section>
      <h2 className="label">Size</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {sizes.map((size) => (
          <button
            key={size}
            className={`h-10 min-w-10 rounded-md border px-3 text-sm font-bold ${
              filters.size === size ? 'border-ink bg-ink text-white dark:border-white dark:bg-white dark:text-ink' : 'bg-white dark:bg-slate-900'
            }`}
            onClick={() => setFilters({ ...filters, size: filters.size === size ? undefined : size, page: 1 })}
          >
            {sizeLabel(size)}
          </button>
        ))}
      </div>
    </section>

    <section>
      <h2 className="label">Color</h2>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {colors.map((color) => (
          <button
            key={color}
            aria-label={color}
            title={color}
            className={`grid h-10 place-items-center rounded-md border ${
              filters.color === color ? 'border-ink ring-2 ring-ink dark:border-white dark:ring-white' : 'bg-white dark:bg-slate-900'
            }`}
            onClick={() => setFilters({ ...filters, color: filters.color === color ? undefined : color, page: 1 })}
          >
            <span className="h-5 w-5 rounded-full border" style={{ backgroundColor: swatches[color] }} />
          </button>
        ))}
      </div>
    </section>

    <section>
      <h2 className="label">Price</h2>
      <div className="mt-3 grid gap-3">
        <input
          type="range"
          min="20"
          max="80"
          value={filters.maxPrice ?? 80}
          onChange={(event) => setFilters({ ...filters, maxPrice: Number(event.target.value), page: 1 })}
          aria-label="Maximum price"
        />
        <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">Up to ${filters.maxPrice ?? 80}</p>
      </div>
    </section>
  </aside>
);

