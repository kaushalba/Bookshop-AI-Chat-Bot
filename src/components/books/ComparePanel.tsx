import Link from 'next/link';
import type { BookWithStock } from '@/types/database';
import { formatLkr } from '@/components/ui/format';

interface ComparePanelProps {
  books: BookWithStock[];
  clearHref: string;
}

export function ComparePanel({ books, clearHref }: ComparePanelProps) {
  if (books.length === 0) {
    return null;
  }

  return (
    <section className="rounded-xl border border-stone-300 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-stone-900">
          Side-by-Side Comparison ({books.length}/3)
        </h2>
        <Link href={clearHref} className="text-xs font-medium text-stone-600 hover:underline">
          Clear comparison
        </Link>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {books.map((item) => (
          <div key={item.id} className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
            <Link href={`/books/${item.id}`} className="font-semibold text-stone-900 hover:underline">
              {item.title}
            </Link>
            <p className="text-stone-600">{item.author}</p>
            <p className="mt-2 font-semibold text-stone-900">{formatLkr(item.price)}</p>
            <p className="mt-1 text-xs text-stone-500">Language: {item.language}</p>
            <p className="mt-2 text-xs text-stone-700">{item.description || 'No description'}</p>
            <div className="mt-3 border-t border-stone-200 pt-2">
              <p className="text-xs font-semibold text-stone-700">
                Branch Stock ({item.total_stock} total):
              </p>
              <ul className="mt-1 space-y-0.5 text-xs text-stone-600">
                {item.branch_stock.map((bs) => (
                  <li key={bs.branch_id}>
                    {bs.branch_name}: {bs.quantity > 0 ? `${bs.quantity} in stock` : 'Out of stock'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
