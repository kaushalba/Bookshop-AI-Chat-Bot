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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Books Catalog</h1>
        <p className="mt-1 text-sm text-stone-600">
          Search by title, author, or ISBN. Select up to 3 books below to compare prices and branch availability.
        </p>
      </div>

      <form
        action="/books"
        method="get"
        className="flex flex-wrap items-center gap-3 rounded-xl border border-stone-200 bg-white p-4"
      >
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
