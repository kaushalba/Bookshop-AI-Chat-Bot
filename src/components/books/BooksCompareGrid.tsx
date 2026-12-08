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

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-stone-600">
          {books.length} book(s) found &middot; {selectedIds.length}/3 selected for comparison
        </p>
        <button
          type="submit"
          disabled={selectedIds.length === 0}
          className="rounded-lg border border-stone-900 px-4 py-1.5 text-xs font-semibold text-stone-900 hover:bg-stone-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
        >
          Compare Selected ({selectedIds.length}/3)
        </button>
      </div>

      {books.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-500">
          No matching books found.
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {books.map((book) => {
            const checked = selectedIds.includes(book.id);
            const disabled = !checked && selectedIds.length >= 3;

            return (
              <div
                key={book.id}
                className={`flex flex-col justify-between rounded-xl border bg-white p-5 transition ${
                  checked ? 'border-stone-900 ring-1 ring-stone-900' : 'border-stone-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs font-medium text-stone-700">
                      {book.language}
                    </span>
                    <label
                      className={`flex items-center gap-1.5 text-xs ${
                        disabled ? 'cursor-not-allowed text-stone-400' : 'cursor-pointer text-stone-600'
                      }`}
                    >
                      <input
                        type="checkbox"
                        name="compare"
                        value={book.id}
                        checked={checked}
                        disabled={disabled}
                        onChange={() => toggleBook(book.id)}
                      />
                      Compare
                    </label>
                  </div>
                  <Link
                    href={`/books/${book.id}`}
                    className="mt-2 block font-semibold text-stone-900 hover:underline"
                  >
                    {book.title}
                  </Link>
                  <p className="text-sm text-stone-600">{book.author}</p>
                  {book.isbn && <p className="mt-1 text-xs text-stone-400">ISBN: {book.isbn}</p>}
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3">
                  <span className="font-semibold text-stone-900">{formatLkr(book.price)}</span>
                  <Link
                    href={`/books/${book.id}`}
                    className="text-xs font-medium text-stone-700 hover:text-stone-950 hover:underline"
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
