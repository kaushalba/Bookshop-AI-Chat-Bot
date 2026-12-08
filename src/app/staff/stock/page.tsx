import { requireStaff } from '@/lib/security/roles';
import { listAllStockMatrix } from '@/lib/services/stock';
import { AlertBanner } from '@/components/ui/AlertBanner';
import { saveStockAction } from '../actions';

export const dynamic = 'force-dynamic';

export default async function StaffStockPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; saved?: string }>;
}) {
  await requireStaff();
  const [params, matrix] = await Promise.all([searchParams, listAllStockMatrix()]);

  return (
    <div className="animate-fade-up space-y-6">
      <div>
        <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-semibold text-sky-800">
          Staff Portal
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Manage Branch Stock
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Update stock quantities per book and branch.
        </p>
      </div>

      {params.error && <AlertBanner variant="error" message={params.error} />}
      {params.saved && <AlertBanner variant="success" message="Stock updated successfully." />}

      {matrix.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-8 text-center text-sm text-slate-500">
          No books or branches found yet.
        </div>
      ) : (
        <>
          {/* Mobile card layout */}
          <div className="space-y-3 md:hidden">
            {matrix.map((row) => (
              <div
                key={`${row.book_id}-${row.branch_id}-mobile`}
                className="rounded-2xl border border-sky-100 bg-white p-4 shadow-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900">{row.book_title}</p>
                    <p className="text-xs text-sky-700">{row.branch_name}</p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                      row.quantity > 0
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {row.quantity > 0 ? 'In stock' : 'Out'}
                  </span>
                </div>
                <form action={saveStockAction} className="mt-3 flex items-center gap-2">
                  <input type="hidden" name="book_id" value={row.book_id} />
                  <input type="hidden" name="branch_id" value={row.branch_id} />
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    defaultValue={row.quantity}
                    className="w-28 rounded-lg border border-sky-200 px-3 py-1.5 text-sm focus:border-sky-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-sky-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-sky-700"
                  >
                    Save
                  </button>
                </form>
              </div>
            ))}
          </div>

          {/* Desktop table layout */}
          <div className="hidden overflow-x-auto rounded-2xl border border-sky-100 bg-white shadow-xs md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-sky-100 bg-sky-50/70 text-xs uppercase text-sky-900">
                <tr>
                  <th className="px-4 py-3.5">Book</th>
                  <th className="px-4 py-3.5">Branch</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Quantity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sky-50">
                {matrix.map((row) => (
                  <tr key={`${row.book_id}-${row.branch_id}`} className="hover:bg-sky-50/30">
                    <td className="px-4 py-3 font-medium text-slate-900">{row.book_title}</td>
                    <td className="px-4 py-3 text-slate-600">{row.branch_name}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          row.quantity > 0
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {row.quantity > 0 ? 'In stock' : 'Out of stock'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <form action={saveStockAction} className="flex items-center gap-2">
                        <input type="hidden" name="book_id" value={row.book_id} />
                        <input type="hidden" name="branch_id" value={row.branch_id} />
                        <input
                          type="number"
                          name="quantity"
                          min="0"
                          defaultValue={row.quantity}
                          className="w-24 rounded-lg border border-sky-200 px-2.5 py-1 text-sm focus:border-sky-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-sky-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sky-700"
                        >
                          Save
                        </button>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
