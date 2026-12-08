import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBookById } from '@/lib/services/books';
import { formatLkr } from '@/components/ui/format';

export const dynamic = 'force-dynamic';

export default async function BookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const book = await getBookById(id).catch(() => null);

  if (!book) {
    notFound();
  }

  return (
    <div className="animate-fade-up space-y-6">
      <Link
        href="/books"
        className="inline-flex items-center gap-1 text-sm font-medium text-sky-700 hover:text-sky-900 hover:underline"
      >
        &larr; Back to Books
      </Link>

      <div className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs sm:p-8">
        <span className="inline-block rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/70">
          {book.language}
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{book.title}</h1>
        <p className="mt-1 text-base text-slate-600">by {book.author}</p>
        {book.isbn && <p className="mt-1 text-xs text-slate-400">ISBN: {book.isbn}</p>}

        <p className="mt-4 text-2xl font-bold text-sky-700">{formatLkr(book.price)}</p>

        <p className="mt-4 text-sm leading-relaxed text-slate-700">
          {book.description || 'No description provided.'}
        </p>
      </div>

      <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-lg font-semibold text-slate-900">
          Branch Stock Availability{' '}
          <span className="ml-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
            {book.total_stock} total copies
          </span>
        </h2>

        {book.branch_stock.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">No branch stock records available yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-sky-50">
            {book.branch_stock.map((entry) => (
              <div
                key={entry.branch_id}
                className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-slate-900">{entry.branch_name}</p>
                  <p className="text-xs text-slate-500">
                    {entry.address} &middot; {entry.hours} &middot; {entry.phone}
                  </p>
                </div>
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${
                    entry.quantity > 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {entry.quantity > 0 ? `${entry.quantity} in stock` : 'Out of stock'}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
