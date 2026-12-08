import { listBranches } from '@/lib/services/branches';

export const dynamic = 'force-dynamic';

export default async function BranchesPage() {
  const branches = await listBranches();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-stone-900">Our Branches</h1>
        <p className="mt-1 text-sm text-stone-600">
          Visit any branch to purchase books in person or call ahead to reserve stock.
        </p>
      </div>

      {branches.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
          No branches found yet. Run <code>supabase/seed.sql</code> to populate branch locations.
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-3">
          {branches.map((branch) => (
            <div key={branch.id} className="rounded-xl border border-stone-200 bg-white p-5">
              <h2 className="text-lg font-semibold text-stone-900">{branch.name}</h2>
              <dl className="mt-3 space-y-2 text-sm text-stone-600">
                <div>
                  <dt className="text-xs font-semibold uppercase text-stone-400">Address</dt>
                  <dd>{branch.address}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-stone-400">Opening Hours</dt>
                  <dd>{branch.hours}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase text-stone-400">Phone</dt>
                  <dd>{branch.phone}</dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
