import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireStaff } from '@/lib/security/roles';
import { stockUpsertSchema, uuidSchema } from '@/lib/validation/bookshop';
import type { BranchStockEntry, Stock } from '@/types/database';

export async function getBookStockByBranches(bookId: string): Promise<BranchStockEntry[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const id = uuidSchema.parse(bookId);
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from('stock')
    .select('quantity, branches(id, name, address, hours, phone)')
    .eq('book_id', id);

  if (error) {
    throw new Error(`Failed to fetch branch stock: ${error.message}`);
  }

  return (data ?? [])
    .map((row) => {
      const branch = Array.isArray(row.branches) ? row.branches[0] : row.branches;
      if (!branch) return null;
      return {
        branch_id: branch.id,
        branch_name: branch.name,
        address: branch.address,
        hours: branch.hours,
        phone: branch.phone,
        quantity: row.quantity,
      };
    })
    .filter((item): item is BranchStockEntry => item !== null)
    .sort((a, b) => a.branch_name.localeCompare(b.branch_name));
}

export async function listAllStockMatrix(): Promise<
  Array<{
    book_id: string;
    book_title: string;
    branch_id: string;
    branch_name: string;
    quantity: number;
  }>
> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const [{ data: books, error: booksErr }, { data: branches, error: branchesErr }, { data: stock, error: stockErr }] =
    await Promise.all([
      supabase.from('books').select('id, title').order('title', { ascending: true }),
      supabase.from('branches').select('id, name').order('name', { ascending: true }),
      supabase.from('stock').select('book_id, branch_id, quantity'),
    ]);

  if (booksErr || branchesErr || stockErr) {
    throw new Error('Failed to load stock matrix.');
  }

  const stockMap = new Map<string, number>();
  for (const row of stock ?? []) {
    stockMap.set(`${row.book_id}:${row.branch_id}`, row.quantity);
  }

  const matrix: Array<{
    book_id: string;
    book_title: string;
    branch_id: string;
    branch_name: string;
    quantity: number;
  }> = [];

  for (const book of books ?? []) {
    for (const branch of branches ?? []) {
      matrix.push({
        book_id: book.id,
        book_title: book.title,
        branch_id: branch.id,
        branch_name: branch.name,
        quantity: stockMap.get(`${book.id}:${branch.id}`) ?? 0,
      });
    }
  }

  return matrix;
}

export async function upsertStock(rawInput: unknown): Promise<Stock> {
  await requireStaff();
  const parsed = stockUpsertSchema.parse(rawInput);
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase
    .from('stock')
    .upsert(
      {
        book_id: parsed.book_id,
        branch_id: parsed.branch_id,
        quantity: parsed.quantity,
      },
      { onConflict: 'book_id,branch_id' }
    )
    .select('*')
    .single<Stock>();

  if (error) {
    throw new Error(`Failed to update stock: ${error.message}`);
  }

  return data;
}
