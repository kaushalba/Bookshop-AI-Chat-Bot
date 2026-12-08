import Link from 'next/link';
import { loginAction } from '../actions';

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-stone-900">Sign in</h1>
      <p className="mt-1 text-sm text-stone-600">Access your customer or staff account.</p>

      {params.error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {params.error}
        </div>
      )}

      {params.message && (
        <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
          {params.message}
        </div>
      )}

      <form action={loginAction} className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-medium text-stone-700">Email</label>
          <input
            type="email"
            name="email"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-stone-700">Password</label>
          <input
            type="password"
            name="password"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
        >
          Sign in
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-stone-600">
        New customer?{' '}
        <Link href="/register" className="font-medium text-stone-900 hover:underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}
