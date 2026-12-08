import { listBranches } from '@/lib/services/branches';

export const dynamic = 'force-dynamic';

export default async function BranchesPage() {
  const branches = await listBranches();

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Our Branches</h1>
        <p className="mt-1 text-sm text-slate-600">
          Visit any branch to purchase books in person or call ahead to reserve stock.
        </p>
      </div>

      {branches.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-8 text-center text-sm text-slate-500">
          No branches found yet. Run <code>supabase/seed.sql</code> to populate branch locations.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {branches.map((branch, idx) => (
            <div
              key={branch.id}
              style={{ animationDelay: `${Math.min(idx * 60, 240)}ms` }}
              className="sky-card animate-fade-up rounded-2xl border border-sky-100 bg-white p-5"
            >
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-500" />
                <h2 className="text-lg font-semibold text-slate-900">{branch.name}</h2>
              </div>
              <dl className="mt-4 space-y-2.5 text-sm text-slate-600">
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                    Address
                  </dt>
                  <dd className="mt-0.5">{branch.address}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                    Opening Hours
                  </dt>
                  <dd className="mt-0.5">{branch.hours}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-sky-700">
                    Phone
                  </dt>
                  <dd className="mt-0.5">
                    <a
                      href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                      className="font-medium text-slate-800 hover:text-sky-700 hover:underline"
                    >
                      {branch.phone}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
