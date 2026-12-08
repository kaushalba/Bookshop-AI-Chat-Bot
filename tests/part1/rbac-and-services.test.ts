import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockRedirect = vi.fn((url: string) => {
  throw new Error(`REDIRECT:${url}`);
});

vi.mock('next/navigation', () => ({
  redirect: (url: string) => mockRedirect(url),
}));

const mockState = {
  configured: true,
  user: null as { id: string; email?: string } | null,
  profile: null as { id: string; full_name: string; role: 'customer' | 'staff' } | null,
  orFilterCaptured: '' as string,
  booksResult: [] as Array<Record<string, unknown>>,
};

vi.mock('@/lib/supabase/env', () => ({
  isSupabaseConfigured: () => mockState.configured,
  getSupabasePublicEnv: () =>
    mockState.configured
      ? { url: 'https://example.supabase.co', anonKey: 'anon-key' }
      : null,
}));

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    auth: {
      getUser: async () => ({ data: { user: mockState.user } }),
    },
    from: (table: string) => {
      if (table === 'profiles') {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: mockState.profile, error: null }),
            }),
          }),
        };
      }

      if (table === 'books') {
        const builder: Record<string, unknown> = {
          select: () => builder,
          order: () => builder,
          limit: () => builder,
          eq: () => builder,
          or: (expr: string) => {
            mockState.orFilterCaptured = expr;
            return builder;
          },
          then: (resolve: (val: { data: unknown; error: null }) => void) =>
            resolve({ data: mockState.booksResult, error: null }),
        };
        return builder;
      }

      throw new Error(`Unexpected table mock: ${table}`);
    },
  }),
}));

import { requireStaff } from '@/lib/security/roles';
import { deleteBook, searchBooks, upsertBook } from '@/lib/services/books';
import { upsertStock } from '@/lib/services/stock';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';

const BOOK_ID = '11111111-1111-4111-8111-111111111111';
const BRANCH_ID = '22222222-2222-4222-8222-222222222222';

describe('Part 1 RBAC & Service Security', () => {
  beforeEach(() => {
    mockState.configured = true;
    mockState.user = null;
    mockState.profile = null;
    mockState.orFilterCaptured = '';
    mockState.booksResult = [];
    mockRedirect.mockClear();
  });

  it('redirects anonymous visitors away from requireStaff and staff mutations', async () => {
    await expect(requireStaff()).rejects.toThrow('REDIRECT:/login');
    await expect(
      upsertBook({ title: 'Test', author: 'Test', price: 500 })
    ).rejects.toThrow('REDIRECT:/login');
    await expect(deleteBook(BOOK_ID)).rejects.toThrow('REDIRECT:/login');
    await expect(
      upsertStock({ book_id: BOOK_ID, branch_id: BRANCH_ID, quantity: 3 })
    ).rejects.toThrow('REDIRECT:/login');
  });

  it('blocks customer accounts from staff routes and mutations', async () => {
    mockState.user = { id: 'cust-1', email: 'customer@bookshop.lk' };
    mockState.profile = {
      id: 'cust-1',
      full_name: 'Customer',
      role: 'customer',
    };

    await expect(requireStaff()).rejects.toThrow('REDIRECT:/?error=forbidden');
    await expect(
      upsertBook({ title: 'Hacked', author: 'Evil', price: 1 })
    ).rejects.toThrow('REDIRECT:/?error=forbidden');
    await expect(deleteBook(BOOK_ID)).rejects.toThrow('REDIRECT:/?error=forbidden');
    await expect(
      upsertStock({ book_id: BOOK_ID, branch_id: BRANCH_ID, quantity: 99 })
    ).rejects.toThrow('REDIRECT:/?error=forbidden');
  });

  it('allows authenticated staff accounts in requireStaff', async () => {
    mockState.user = { id: 'staff-1', email: 'staff@bookshop.lk' };
    mockState.profile = {
      id: 'staff-1',
      full_name: 'Staff Member',
      role: 'staff',
    };

    const session = await requireStaff();
    expect(session.profile.role).toBe('staff');
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it('sanitizes filter metacharacters in book search', async () => {
    await searchBooks({ query: 'Maali%_,(test)' });
    expect(mockState.orFilterCaptured).toBe(
      'title.ilike.%Maali test%,author.ilike.%Maali test%,isbn.ilike.%Maali test%'
    );
  });

  it('blocks admin Supabase client in browser environments', () => {
    const originalWindow = (globalThis as { window?: unknown }).window;
    (globalThis as { window?: unknown }).window = {};
    try {
      expect(() => createAdminSupabaseClient()).toThrow(
        'createAdminSupabaseClient must never run in the browser.'
      );
    } finally {
      if (originalWindow === undefined) {
        delete (globalThis as { window?: unknown }).window;
      } else {
        (globalThis as { window?: unknown }).window = originalWindow;
      }
    }
  });
});
