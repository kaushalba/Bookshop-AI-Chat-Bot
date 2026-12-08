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
    <div className="space-y-8 sm:space-y-10">
      {params.error === 'forbidden' && (
        <AlertBanner
          variant="error"
          message="Access denied: staff permissions are required for that page."
        />
      )}

      {!configured && (
        <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
          <p className="font-semibold">Supabase Setup Required</p>
          <p className="mt-1">
            Copy <code>.env.example</code> to <code>.env.local</code>, add your Supabase project URL and keys, and run{' '}
            <code>supabase/migrations/0001_part1_schema.sql</code> + <code>supabase/seed.sql</code> in the Supabase SQL Editor.
          </p>
        </div>
      )}

      <section className="animate-fade-up relative overflow-hidden rounded-3xl border border-sky-200/80 bg-gradient-to-br from-sky-500 via-sky-600 to-sky-700 p-6 text-white shadow-lg shadow-sky-200/60 sm:p-10">
        {/* Ambient animated sky orbs */}
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-white/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-sky-300/25 blur-2xl"
          style={{ animationDelay: '2s' }}
        />

        <div className="relative z-10 max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-50 ring-1 ring-white/25 backdrop-blur-sm">
            Sri Lanka&apos;s Multi-Branch Bookshop Catalog
          </span>
          <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-4xl">
            Find your next book &amp; check live branch availability
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-sky-50/90 sm:text-base">
            Browse titles in English, Sinhala, and Tamil, compare up to 3 books side by side, and see exact shelf stock across our branches.
          </p>

          <form action="/books" method="get" className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <input
              type="text"
              name="q"
              placeholder="Search by title, author, or ISBN..."
              className="w-full rounded-xl border border-white/30 bg-white px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm focus:border-white focus:outline-none focus:ring-2 focus:ring-sky-200 sm:max-w-md"
            />
            <div className="flex flex-col gap-2.5 sm:flex-row">
              <button
                type="submit"
                className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 sm:w-auto"
              >
                Search Books
              </button>
              <Link
                href="/branches"
                className="w-full rounded-xl border border-white/35 bg-white/15 px-5 py-3 text-center text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/25 sm:w-auto"
              >
                Branches ({branches.length})
              </Link>
            </div>
          </form>
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xl font-bold text-slate-900">Featured Books</h2>
          <Link
            href="/books"
            className="text-sm font-semibold text-sky-700 transition hover:text-sky-900 hover:underline"
          >
            Browse all &amp; compare &rarr;
          </Link>
        </div>

        {books.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-8 text-center text-sm text-slate-500">
            No books loaded yet. Seed your Supabase database to display catalog titles.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book, idx) => (
              <Link
                key={book.id}
                href={`/books/${book.id}`}
                style={{ animationDelay: `${Math.min(idx * 55, 300)}ms` }}
                className="sky-card animate-fade-up flex flex-col justify-between rounded-2xl border border-sky-100 bg-white p-5"
              >
                <div>
                  <span className="inline-block rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/70">
                    {book.language}
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-slate-900">{book.title}</h3>
                  <p className="text-sm text-slate-600">{book.author}</p>
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-sky-50 pt-3">
                  <p className="text-base font-bold text-sky-700">{formatLkr(book.price)}</p>
                  <span className="text-xs font-medium text-slate-500">View stock &rarr;</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
