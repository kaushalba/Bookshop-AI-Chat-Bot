import Link from 'next/link';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { searchBooks } from '@/lib/services/books';
import { listBranches } from '@/lib/services/branches';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { formatLkr } from '@/components/ui/format';

export const dynamic = 'force-dynamic';

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;
  const configured = isSupabaseConfigured();
  const [books, branches] = configured
    ? await Promise.all([searchBooks({ limit: 6 }), listBranches()])
    : [[], []];

  return (
    <div className="space-y-8">
      {params.error === 'forbidden' && (
        <AlertBanner
          variant="error"
          message="Access denied: staff permissions are required for that page."
        />
      )}

      {!configured && (
        <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-semibold">Supabase Setup Required</p>
          <p className="mt-1">
            Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase project URL and keys, and run{' '}
            <code>supabase/migrations/0001_part1_schema.sql</code> + <code>supabase/seed.sql</code> in the Supabase SQL Editor.
          </p>
        </div>
      )}

      <section className="rounded-2xl border border-stone-200 bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold tracking-tight text-stone-900">
          Find your next book &amp; check branch availability
        </h1>
        <p className="mt-2 max-w-2xl text-stone-600">
          Browse our catalog in English, Sinhala, and Tamil, compare up to 3 books side by side, and check real-time stock across our branches.
        </p>

        <form action="/books" method="get" className="mt-6 flex flex-wrap gap-3">
          <input
            type="text"
            name="q"
            placeholder="Search by title, author, or ISBN..."
            className="w-full max-w-md rounded-lg border border-stone-300 px-4 py-2.5 text-sm focus:border-stone-900 focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
          >
            Search Books
          </button>
          <Link
            href="/branches"
            className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-100"
          >
            View Branches ({branches.length})
          </Link>
        </form>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-stone-900">Featured Books</h2>
          <Link href="/books" className="text-sm font-medium text-stone-700 hover:underline">
            Browse all &amp; compare &rarr;
          </Link>
        </div>

        {books.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
            No books loaded yet. Seed your Supabase database to display catalog titles.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-5 transition hover:border-stone-400"
              >
                <div>
                  <span className="inline-block rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                    {book.language}
                  </span>
                  <h3 className="mt-2 font-semibold text-stone-900">{book.title}</h3>
                  <p className="text-sm text-stone-600">{book.author}</p>
                </div>
                <p className="mt-4 text-base font-semibold text-stone-900">
                  {formatLkr(book.price)}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
