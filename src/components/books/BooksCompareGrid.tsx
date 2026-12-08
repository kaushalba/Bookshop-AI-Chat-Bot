'use client';

import { useState } from 'react';
import Link from 'next/link';
import type { Book } from '@/types/database';
import { formatLkr } from '@/components/ui/format';

interface BooksCompareGridProps {
  books: Book[];
  query: string;
  language: string;
  initialCompareIds: string[];
}

export function BooksCompareGrid({
  books,
  query,
  language,
  initialCompareIds,
}: BooksCompareGridProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>(initialCompareIds.slice(0, 3));

  function toggleBook(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  }

  return (
    <form action="/books" method="get" className="space-y-4">
      <input type="hidden" name="q" value={query} />
      <input type="hidden" name="language" value={language} />

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-600">
          <span className="font-medium text-slate-900">{books.length}</span> book(s) found &middot;{' '}
          <span className="font-medium text-sky-700">{selectedIds.length}/3</span> selected
        </p>
        <button
          type="submit"
          disabled={selectedIds.length === 0}
          className="w-full rounded-xl bg-gradient-to-r from-sky-500 to-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-sky-200 transition hover:from-sky-600 hover:to-sky-700 disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto"
        >
          Compare Selected ({selectedIds.length}/3)
        </button>
      </div>

      {books.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sky-200 bg-white p-8 text-center text-sm text-slate-500">
          No matching books found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book, idx) => {
            const checked = selectedIds.includes(book.id);
            const disabled = !checked && selectedIds.length >= 3;

            return (
              <div
                key={book.id}
                style={{ animationDelay: `${Math.min(idx * 40, 240)}ms` }}
                className={`sky-card animate-fade-up flex flex-col justify-between rounded-2xl border bg-white p-5 ${
                  checked
                    ? 'border-sky-500 ring-2 ring-sky-200'
                    : 'border-sky-100'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700 ring-1 ring-sky-200/70">
                      {book.language}
                    </span>
                    <label
                      className={`flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium ${
                        disabled
                          ? 'cursor-not-allowed text-slate-400'
                          : 'cursor-pointer text-slate-600 hover:bg-sky-50 hover:text-sky-800'
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="compare"
                        value={book.id}
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleBook(book.id)}
                        className="accent-sky-600"
                      />
                      Compare
                    </label>
                  </div>
                  <Link
                    href={`/books/${book.id}`}
                    className="mt-3 block text-base font-semibold text-slate-900 transition hover:text-sky-700"
                  >
                    {book.title}
                  </Link>
                  <p className="text-sm text-slate-600">{book.author}</p>
                  {book.isbn && <p className="mt-1 text-xs text-slate-400">ISBN: {book.isbn}</p>}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-sky-50 pt-3">
                  <span className="text-base font-bold text-slate-900">{formatLkr(book.price)}</span>
                  <Link
                    href={`/books/${book.id}`}
                    className="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-semibold text-sky-700 transition hover:bg-sky-100"
                  >
                    Check Stock &rarr;
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </form>
  );
}
