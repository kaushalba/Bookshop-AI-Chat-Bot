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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Staff: Manage Books &amp; Prices</h1>
        <p className="mt-1 text-sm text-stone-600">
          Protected by server-side staff check and Supabase RLS.
        </p>
      </div>

      {params.error && <AlertBanner variant="error" message={params.error} />}
      {params.saved && <AlertBanner variant="success" message="Book changes saved." />}

      <section className="rounded-xl border border-stone-200 bg-white p-5">
        <h2 className="text-base font-semibold text-stone-900">Add New Book</h2>
        <form action={saveBookAction} className="mt-4 grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            name="title"
            required
            placeholder="Title"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            name="author"
            required
            placeholder="Author"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
          <input
            type="text"
            name="isbn"
            placeholder="ISBN (optional)"
            className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
          <div className="flex gap-2">
            <select
              name="language"
              defaultValue="English"
              className="rounded-lg border border-stone-300 px-3 py-2 text-sm"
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
              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm"
            />
          </div>
          <textarea
            name="description"
            rows={2}
            placeholder="Short description"
            className="sm:col-span-2 rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-800"
            >
              Add Book
            </button>
          </div>
        </form>
      </section>

      <section className="space-y-3">
        <h2 className="text-base font-semibold text-stone-900">Existing Catalog ({books.length})</h2>
        <div className="space-y-3">
          {books.map((book) => (
            <div key={book.id} className="rounded-xl border border-stone-200 bg-white p-4">
              <form action={saveBookAction} className="grid gap-2 sm:grid-cols-6 sm:items-center">
                <input type="hidden" name="id" value={book.id} />
                <input
                  type="text"
                  name="title"
                  defaultValue={book.title}
                  required
                  placeholder="Title"
                  className="sm:col-span-2 rounded border border-stone-300 px-2.5 py-1.5 text-sm"
                />
                <input
                  type="text"
                  name="author"
                  defaultValue={book.author}
                  required
                  placeholder="Author"
                  className="rounded border border-stone-300 px-2.5 py-1.5 text-sm"
                />
                <select
                  name="language"
                  defaultValue={book.language}
                  className="rounded border border-stone-300 px-2 py-1.5 text-sm"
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
                  className="rounded border border-stone-300 px-2.5 py-1.5 text-sm"
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="rounded bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-800"
                  >
                    Update
                  </button>
                </div>
                <input
                  type="text"
                  name="isbn"
                  defaultValue={book.isbn ?? ''}
                  placeholder="ISBN"
                  className="sm:col-span-2 rounded border border-stone-300 px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  name="description"
                  defaultValue={book.description}
                  placeholder="Description"
                  className="sm:col-span-4 rounded border border-stone-300 px-2.5 py-1.5 text-xs"
                />
              </form>
              <form action={deleteBookAction} className="mt-2">
                <input type="hidden" name="id" value={book.id} />
                <button type="submit" className="text-xs text-red-600 hover:underline">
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
