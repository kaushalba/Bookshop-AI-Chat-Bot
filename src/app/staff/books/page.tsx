import { requireStaff } from '@/lib/security/roles';
import { searchBooks } from '@/lib/services/books';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { deleteBookAction, saveBookAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function StaffBooksPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireStaff();
  const [params, books] = await Promise.all([searchParams, searchBooks({ limit: 50 })]);

  return (
    <div className="animate-fade-up space-y-8">
      <div>
        <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-semibold text-sky-800">
          Staff Portal
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Manage Books &amp; Prices
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Protected by middleware, server-side staff check, and Supabase RLS.
        </p>
      </div>

      {params.error && <AlertBanner variant="error" message={params.error} />}
      {params.saved && <AlertBanner variant="success" message="Book changes saved." />}

      <section className="rounded-2xl border border-sky-100 bg-white p-5 shadow-xs sm:p-6">
        <h2 className="text-base font-semibold text-slate-900">Add New Book</h2>
        <form action={saveBookAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            name="title"
            required
            placeholder="Title"
            className="rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            name="author"
            required
            placeholder="Author"
            className="rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
          />
          <input
            type="text"
            name="isbn"
            placeholder="ISBN (optional)"
            className="rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
          />
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              name="language"
              defaultValue="English"
              className="rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm focus:border-sky-500 focus:outline-none"
            >
              <option value="English">English</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Tamil">Tamil</option>
            </select>
            <input
              type="number"
              name="price"
              step="0.01"
              min="0"
              required
              placeholder="Price (LKR)"
              className="flex-1 rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none"
            />
          </div>
          <textarea
            name="description"
            rows={2}
            placeholder="Short description"
            className="rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm focus:border-sky-500 focus:bg-white focus:outline-none sm:col-span-2"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-600 hover:to-sky-700 sm:w-auto"
            >
              Add Book
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Existing Catalog ({books.length})
        </h2>
        <div className="space-y-3">
          {books.map((book) => (
            <div key={book.id} className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs sm:p-5">
              <form action={saveBookAction} className="grid gap-2.5 sm:grid-cols-6 sm:items-center">
                <input type="hidden" name="id" value={book.id} />
                <input
                  type="text"
                  name="title"
                  defaultValue={book.title}
                  required
                  placeholder="Title"
                  className="rounded-lg border border-sky-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none sm:col-span-2"
                />
                <input
                  type="text"
                  name="author"
                  defaultValue={book.author}
                  required
                  placeholder="Author"
                  className="rounded-lg border border-sky-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
                <select
                  name="language"
                  defaultValue={book.language}
                  className="rounded-lg border border-sky-200 bg-white px-2.5 py-2 text-sm focus:border-sky-500 focus:outline-none"
                >
                  <option value="English">English</option>
                  <option value="Sinhala">Sinhala</option>
                  <option value="Tamil">Tamil</option>
                </select>
                <input
                  type="number"
                  name="price"
                  step="0.01"
                  min="0"
                  defaultValue={book.price}
                  required
                  className="rounded-lg border border-sky-200 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
                >
                  Update
                </button>
                <input
                  type="text"
                  name="isbn"
                  defaultValue={book.isbn ?? ''}
                  placeholder="ISBN"
                  className="rounded-lg border border-sky-100 bg-sky-50/20 px-3 py-1.5 text-xs focus:border-sky-500 focus:bg-white focus:outline-none sm:col-span-2"
                />
                <input
                  type="text"
                  name="description"
                  defaultValue={book.description}
                  placeholder="Description"
                  className="rounded-lg border border-sky-100 bg-sky-50/20 px-3 py-1.5 text-xs focus:border-sky-500 focus:bg-white focus:outline-none sm:col-span-4"
                />
              </form>
              <form action={deleteBookAction} className="mt-2.5">
                <input type="hidden" name="id" value={book.id} />
                <button type="submit" className="text-xs font-medium text-red-600 hover:underline">
                  Delete book
                </button>
              </form>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
