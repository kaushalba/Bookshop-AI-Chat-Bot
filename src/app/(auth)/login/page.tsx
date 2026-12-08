import Link from 'next/link';
import { loginAction } from '../actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="animate-fade-up mx-auto max-w-md rounded-2xl border border-sky-100 bg-white p-6 shadow-md shadow-sky-100/70 sm:p-8">
      <div className="mb-5">
        <span className="inline-block rounded-full bg-sky-50 px-3 py-0.5 text-xs font-semibold text-sky-700">
          Welcome back
        </span>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">Sign in</h1>
        <p className="mt-1 text-sm text-slate-600">Access your customer or staff account.</p>
      </div>

      {params.error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {params.error}
        </div>
      )}

      {params.message && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
          {params.message}
        </div>
      )}

      <form action={loginAction} className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700">Email</label>
          <input
            type="email"
            name="email"
            required
            className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Password</label>
          <input
            type="password"
            name="password"
            required
            className="mt-1 w-full rounded-xl border border-sky-200 bg-sky-50/20 px-3.5 py-2.5 text-sm text-slate-900 focus:border-sky-500 focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 py-2.5 text-sm font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-600 hover:to-sky-700"
        >
          Sign in
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-600">
        New customer?{' '}
        <Link href="/register" className="font-semibold text-sky-700 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
