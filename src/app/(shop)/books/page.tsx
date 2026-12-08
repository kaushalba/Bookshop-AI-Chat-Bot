import Link from 'next/link';
import { compareBooks, searchBooks } from '@/lib/services/books';

export const dynamic = 'force-dynamic';

export default async function BooksPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; language?: string; compare?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = params.q ?? '';
  const language = params.language ?? 'All';

  const rawCompare = params.compare;
  const compareIds = Array.isArray(rawCompare)
    ? rawCompare.slice(0, 3)
    : rawCompare
      ? rawCompare.split(',').filter(Boolean).slice(0, 3)
      : [];

  const [books, compared] = await Promise.all([
    searchBooks({ query, language, limit: 50 }),
    compareIds.length > 0 ? compareBooks(compareIds) : Promise.resolve([]),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Books Catalog</h1>
        <p className="mt-1 text-sm text-stone-600">
          Search by title, author, or ISBN. Select up to 3 books below to compare prices and branch availability.
        </p>
      </div>

      <form action="/books" method="get" className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Search title, author, ISBN..."
          className="min-w-[220px] flex-1 rounded-lg border border-stone-300 px-3.5 py-2 text-sm focus:border-stone-900 focus:outline-none"
        />
        <select
          name="language"
          defaultValue={language}
          className="rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
        >
          <option value="All">All Languages</option>
          <option value="English">English</option>
          <option value="Sinhala">Sinhala</option>
          <option value="Tamil">Tamil</option>
        </select>
        <button
          type="submit"
          className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
        >
          Filter
        </button>
      </form>

      {compared.length > 0 && (
        <section className="rounded-xl border border-stone-300 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-stone-900">
              Side-by-Side Comparison ({compared.length}/3)
            </h2>
            <Link href="/books" className="text-xs font-medium text-stone-600 hover:underline">
              Clear comparison
            </Link>
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {compared.map((item) => (
              <div key={item.id} className="rounded-lg border border-stone-200 bg-stone-50 p-4 text-sm">
                <h3 className="font-semibold text-stone-900">{item.title}</h3>
                <p className="text-stone-600">{item.author}</p>
                <p className="mt-2 font-semibold text-stone-900">
                  LKR {Number(item.price).toLocaleString('en-LK', { minimumFractionDigits: 2 })}
                </p>
                <p className="mt-1 text-xs text-stone-500">Language: {item.language}</p>
                <p className="mt-2 text-xs text-stone-700">{item.description || 'No description'}</p>
                <div className="mt-3 border-t border-stone-200 pt-2">
                  <p className="text-xs font-semibold text-stone-700">Branch Stock ({item.total_stock} total):</p>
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
      )}

      <form action="/books" method="get" className="space-y-4">
        <input type="hidden" name="q" value={query} />
        <input type="hidden" name="language" value={language} />

        <div className="flex items-center justify-between">
          <p className="text-sm text-stone-600">{books.length} book(s) found</p>
          <button
            type="submit"
            className="rounded-lg border border-stone-900 px-4 py-1.5 text-xs font-semibold text-stone-900 hover:bg-stone-900 hover:text-white"
          >
            Compare Selected (max 3)
          </button>
        </div>

        {books.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            No matching books found.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <div
                key={book.id}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                      {book.language}
                    </span>
                    <label className="flex items-center gap-1.5 text-xs text-stone-600">
                      <input
                        type="checkbox"
                        name="compare"
                        value={book.id}
                        defaultChecked={compareIds.includes(book.id)}
                      />
                      Compare
                    </label>
                  </div>
                  <Link href={`/books/${book.id}`} className="mt-2 block font-semibold text-stone-900 hover:underline">
                    {book.title}
                  </Link>
                  <p className="text-sm text-stone-600">{book.author}</p>
                  {book.isbn && <p className="mt-1 text-xs text-stone-400">ISBN: {book.isbn}</p>}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <span className="font-semibold text-stone-900">
                    LKR {Number(book.price).toLocaleString('en-LK', { minimumFractionDigits: 2 })}
                  </span>
                  <Link
                    href={`/books/${book.id}`}
                    className="text-xs font-medium text-stone-700 hover:text-stone-950 hover:underline"
                  >
                    Check Stock &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </form>
    </div>
  );
}
