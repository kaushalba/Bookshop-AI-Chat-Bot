import { requireStaff } from '@/lib/security/roles';
import { listAllStockMatrix } from '@/lib/services/stock';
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
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Staff: Manage Branch Stock</h1>
        <p className="mt-1 text-sm text-stone-600">
          Update stock quantities per book and branch.
        </p>
      </div>

      {params.error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
          {params.error}
        </div>
      )}
      {params.saved && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">
          Stock updated successfully.
        </div>
      )}

      {matrix.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
          No books or branches found yet.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase text-stone-500">
              <tr>
                <th className="px-4 py-3">Book</th>
                <th className="px-4 py-3">Branch</th>
                <th className="px-4 py-3">Quantity</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {matrix.map((row) => (
                <tr key={`${row.book_id}-${row.branch_id}`}>
                  <td className="px-4 py-3 font-medium text-stone-900">{row.book_title}</td>
                  <td className="px-4 py-3 text-stone-600">{row.branch_name}</td>
                  <td className="px-4 py-3" colSpan={2}>
                    <form action={saveStockAction} className="flex items-center gap-2">
                      <input type="hidden" name="book_id" value={row.book_id} />
                      <input type="hidden" name="branch_id" value={row.branch_id} />
                      <input
                        type="number"
                        name="quantity"
                        min="0"
                        defaultValue={row.quantity}
                        className="w-24 rounded border border-stone-300 px-2.5 py-1 text-sm"
                      />
                      <button
                        type="submit"
                        className="rounded bg-stone-900 px-3 py-1 text-xs font-medium text-white hover:bg-stone-800"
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
      )}
    </div>
  );
}
