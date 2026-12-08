import { compareBooks, searchBooks } from '@/lib/services/books';
import { BooksCompareGrid } from '@/components/books/BooksCompareGrid';
import { ComparePanel } from '@/components/books/ComparePanel';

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

  const clearParams = new URLSearchParams();
  if (query) clearParams.set('q', query);
  if (language && language !== 'All') clearParams.set('language', language);
  const clearHref = clearParams.toString() ? `/books?${clearParams.toString()}` : '/books';

  return (
    <div className="space-y-6 sm:space-y-8">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Books Catalog</h1>
        <p className="mt-1 text-sm text-slate-600">
          Search by title, author, or ISBN. Select up to 3 books below to compare prices and branch availability.
        </p>
      </div>

      <form
        action="/books"
        method="get"
        className="animate-fade-up flex flex-col gap-3 rounded-2xl border border-sky-100 bg-white p-4 shadow-xs sm:flex-row sm:items-center"
      >
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Search title, author, ISBN..."
          className="w-full flex-1 rounded-xl border border-sky-200 bg-sky-50/30 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-500 focus:bg-white focus:outline-none"
        />
        <div className="flex gap-2 sm:w-auto">
          <select
            name="language"
            defaultValue={language}
            className="flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-sky-500 focus:outline-none sm:flex-none"
          >
            <option value="All">All Languages</option>
            <option value="English">English</option>
            <option value="Sinhala">Sinhala</option>
            <option value="Tamil">Tamil</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-600 hover:to-sky-700"
          >
            Filter
          </button>
        </div>
      </form>

      <ComparePanel books={compared} clearHref={clearHref} />

      <BooksCompareGrid
        books={books}
        query={query}
        language={language}
        initialCompareIds={compareIds}
      />
    </div>
  );
}
