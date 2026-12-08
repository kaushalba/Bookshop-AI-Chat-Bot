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
    <section className="animate-fade-up rounded-2xl border border-sky-200 bg-gradient-to-br from-white via-sky-50/40 to-white p-4 shadow-sm shadow-sky-100 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-semibold text-slate-900">
          Side-by-Side Comparison{' '}
          <span className="ml-1 rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
            {books.length}/3
          </span>
        </h2>
        <Link
          href={clearHref}
          className="text-xs font-medium text-sky-700 hover:text-sky-900 hover:underline"
        >
          Clear comparison
        </Link>
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {books.map((item) => (
          <div
            key={item.id}
            className="rounded-xl border border-sky-100 bg-white p-4 text-sm shadow-xs"
          >
            <Link
              href={`/books/${item.id}`}
              className="font-semibold text-slate-900 hover:text-sky-700 hover:underline"
            >
              {item.title}
            </Link>
            <p className="text-slate-600">{item.author}</p>
            <p className="mt-2 font-bold text-sky-700">{formatLkr(item.price)}</p>
            <p className="mt-1 text-xs text-slate-500">Language: {item.language}</p>
            <p className="mt-2 text-xs leading-relaxed text-slate-600">
              {item.description || 'No description'}
            </p>
            <div className="mt-3 border-t border-sky-100 pt-2.5">
              <p className="text-xs font-semibold text-slate-700">
                Branch Stock ({item.total_stock} total):
              </p>
              <ul className="mt-1 space-y-1 text-xs text-slate-600">
                {item.branch_stock.map((bs) => (
                  <li key={bs.branch_id} className="flex items-center justify-between gap-2">
                    <span>{bs.branch_name}</span>
                    <span
                      className={
                        bs.quantity > 0
                          ? 'font-medium text-emerald-700'
                          : 'text-slate-400'
                      }
                    >
                      {bs.quantity > 0 ? `${bs.quantity} in stock` : 'Out of stock'}
                    </span>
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
