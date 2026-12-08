import type { Metadata } from 'next';
import Link from 'next/link';
import { getCurrentUserProfile } from '@/lib/security/roles';
import { signOutAction } from '@/app/(auth)/actions';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bookshop Catalog & Branch Stock',
  description: 'Search books, compare prices, and check branch stock availability.',
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await getCurrentUserProfile();
  const isStaff = session?.profile?.role === 'staff';

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="border-b border-stone-200 bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
            <Link href="/" className="text-lg font-semibold tracking-tight text-stone-900">
              Lanka Books
            </Link>
            <nav className="flex items-center gap-5 text-sm font-medium text-stone-700">
              <Link href="/books" className="hover:text-stone-950">
                Books
              </Link>
              <Link href="/branches" className="hover:text-stone-950">
                Branches
              </Link>
              {isStaff && (
                <>
                  <Link href="/staff/books" className="text-amber-700 hover:text-amber-900">
                    Staff Books
                  </Link>
                  <Link href="/staff/stock" className="text-amber-700 hover:text-amber-900">
                    Staff Stock
                  </Link>
                </>
              )}
              {session ? (
                <div className="flex items-center gap-3 border-l border-stone-200 pl-4">
                  <span className="text-xs text-stone-500">
                    {session.profile?.full_name || session.email} ({session.profile?.role ?? 'customer'})
                  </span>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="rounded-md border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-700 hover:bg-stone-100"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="flex items-center gap-2 border-l border-stone-200 pl-4">
                  <Link
                    href="/login"
                    className="rounded-md px-2.5 py-1 text-stone-700 hover:bg-stone-100"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    className="rounded-md bg-stone-900 px-3 py-1 text-white hover:bg-stone-800"
                  >
                    Register
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">{children}</main>

        <footer className="border-t border-stone-200 bg-white py-5 text-center text-xs text-stone-500">
          Lanka Books — Part 1 Catalog & Branch Stock Platform (No online checkout in v1)
        </footer>
      </body>
    </html>
  );
}
