import Link from 'next/link';
import { registerAction } from '../actions';

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
      <h1 className="text-xl font-bold text-stone-900">Create customer account</h1>
      <p className="mt-1 text-sm text-stone-600">
        New accounts default to the customer role.
      </p>

      {params.error && (
        <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          {params.error}
        </div>
      )}

      <form action={registerAction} className="mt-5 space-y-4">
        <div>
          <label className="block text-xs font-medium text-stone-700">Full Name</label>
          <input
            type="text"
            name="fullName"
            required
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>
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
            minLength={6}
            required
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:border-stone-900 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-800"
        >
          Register
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-stone-600">
        Already have an account?{' '}
        <Link href="/login" className="font-medium text-stone-900 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
