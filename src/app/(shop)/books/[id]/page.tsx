import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getBookById } from '@/lib/services/books';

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
    <div className="space-y-6">
      <Link href="/books" className="text-sm text-stone-600 hover:underline">
        &larr; Back to Books
      </Link>

      <div className="rounded-2xl border border-stone-200 bg-white p-6">
        <span className="inline-block rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-700">
          {book.language}
        </span>
        <h1 className="mt-3 text-2xl font-bold text-stone-900">{book.title}</h1>
        <p className="text-base text-stone-600">by {book.author}</p>
        {book.isbn && <p className="mt-1 text-xs text-stone-400">ISBN: {book.isbn}</p>}

        <p className="mt-4 text-xl font-semibold text-stone-900">
          LKR {Number(book.price).toLocaleString('en-LK', { minimumFractionDigits: 2 })}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-stone-700">
          {book.description || 'No description provided.'}
        </p>
      </div>

      <section className="rounded-2xl border border-stone-200 bg-white p-6">
        <h2 className="text-lg font-semibold text-stone-900">
          Branch Stock Availability ({book.total_stock} total copies)
        </h2>

        {book.branch_stock.length === 0 ? (
          <p className="mt-3 text-sm text-stone-500">No branch stock records available yet.</p>
        ) : (
          <div className="mt-4 divide-y divide-stone-100">
            {book.branch_stock.map((entry) => (
              <div key={entry.branch_id} className="flex flex-wrap items-center justify-between gap-4 py-3">
                <div>
                  <p className="font-medium text-stone-900">{entry.branch_name}</p>
                  <p className="text-xs text-stone-500">
                    {entry.address} &middot; {entry.hours} &middot; {entry.phone}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    entry.quantity > 0
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-stone-100 text-stone-500'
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
