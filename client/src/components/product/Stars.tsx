import { Star } from 'lucide-react';

export const Stars = ({ value, count }: { value: number; count?: number }) => (
  <div className="flex items-center gap-1 text-sm text-slate-500 dark:text-slate-400">
    <div className="flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-4 w-4 ${star <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-slate-300 dark:text-slate-700'}`}
        />
      ))}
    </div>
    <span>{value ? value.toFixed(1) : 'New'}</span>
    {typeof count === 'number' && <span>({count})</span>}
  </div>
);

