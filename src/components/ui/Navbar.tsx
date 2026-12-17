'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOutAction } from '@/app/(auth)/actions';

interface NavbarProps {
  userLabel: string | null;
  role: 'customer' | 'staff' | null;
}

export function Navbar({ userLabel, role }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const isStaff = role === 'staff';

  const navLinkClass = (href: string, accent = false) => {
    const active = pathname === href || (href !== '/' && pathname.startsWith(href));
    if (accent) {
      return `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
        active
          ? 'bg-sky-600 text-white shadow-sm'
          : 'text-sky-700 hover:bg-sky-100/80 hover:text-sky-900'
      }`;
    }
    return `rounded-lg px-3 py-1.5 text-sm font-medium transition ${
      active
        ? 'bg-sky-100 text-sky-900'
        : 'text-slate-600 hover:bg-sky-50 hover:text-sky-800'
    }`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-sky-100 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          onClick={() => setMenuOpen(false)}
          className="group flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-sky-600 text-sm font-bold text-white shadow-sm shadow-sky-200 transition group-hover:scale-105">
            LB
          </span>
          <span>
            Lanka <span className="text-sky-600">Books</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-1.5 md:flex">
          <Link href="/books" className={navLinkClass('/books')}>
            Books
          </Link>
          <Link href="/branches" className={navLinkClass('/branches')}>
            Branches
          </Link>
          {isStaff && (
            <>
              <Link href="/staff/books" className={navLinkClass('/staff/books', true)}>
                Staff Books
              </Link>
              <Link href="/staff/stock" className={navLinkClass('/staff/stock', true)}>
                Staff Stock
              </Link>
              <Link href="/staff/documents" className={navLinkClass('/staff/documents', true)}>
                Staff Docs
              </Link>
            </>
          )}

          {userLabel ? (
            <div className="ml-3 flex items-center gap-2.5 border-l border-sky-100 pl-3">
              <span className="max-w-[180px] truncate rounded-full bg-sky-50 px-2.5 py-1 text-xs font-medium text-sky-800 ring-1 ring-sky-200/70">
                {userLabel} &middot; {role ?? 'customer'}
              </span>
              <form action={signOutAction}>
                <button
                  type="submit"
                  className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
                >
                  Sign out
                </button>
              </form>
            </div>
          ) : (
            <div className="ml-3 flex items-center gap-2 border-l border-sky-100 pl-3">
              <Link
                href="/login"
                className="rounded-lg px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-sky-50 hover:text-sky-800"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="rounded-lg bg-gradient-to-r from-sky-500 to-sky-600 px-3.5 py-1.5 text-sm font-medium text-white shadow-sm shadow-sky-200 transition hover:from-sky-600 hover:to-sky-700"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-lg border border-sky-200 bg-white p-2 text-sky-700 transition hover:bg-sky-50 md:hidden"
        >
          {menuOpen ? (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {menuOpen && (
        <nav className="animate-slide-down border-t border-sky-100 bg-white px-4 pb-4 pt-3 shadow-lg shadow-sky-100/50 md:hidden">
          <div className="flex flex-col space-y-1.5">
            <Link
              href="/books"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-800"
            >
              Books
            </Link>
            <Link
              href="/branches"
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-sky-50 hover:text-sky-800"
            >
              Branches
            </Link>
            {isStaff && (
              <>
                <Link
                  href="/staff/books"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50"
                >
                  Staff Books
                </Link>
                <Link
                  href="/staff/stock"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50"
                >
                  Staff Stock
                </Link>
                <Link
                  href="/staff/documents"
                  onClick={() => setMenuOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50"
                >
                  Staff Docs
                </Link>
              </>
            )}

            <div className="mt-2 border-t border-sky-100 pt-3">
              {userLabel ? (
                <div className="flex items-center justify-between gap-3">
                  <span className="truncate rounded-full bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800 ring-1 ring-sky-200/70">
                    {userLabel} ({role ?? 'customer'})
                  </span>
                  <form action={signOutAction}>
                    <button
                      type="submit"
                      className="rounded-lg border border-sky-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:bg-sky-50"
                    >
                      Sign out
                    </button>
                  </form>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg border border-sky-200 py-2.5 text-center text-sm font-medium text-slate-700 hover:bg-sky-50"
                  >
                    Login
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-lg bg-gradient-to-r from-sky-500 to-sky-600 py-2.5 text-center text-sm font-medium text-white shadow-sm"
                  >
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
