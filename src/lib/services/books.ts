import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { requireStaff } from '@/lib/security/roles';
import {
  bookUpsertSchema,
  compareBooksSchema,
  searchBooksSchema,
  uuidSchema,
} from '@/lib/validation/bookshop';
import type { Book, BookWithStock, BranchStockEntry } from '@/types/database';

function sanitizeSearchTerm(raw: string): string {
  return raw.replace(/[%_(),]/g, ' ').replace(/\s+/g, ' ').trim();
}

export async function searchBooks(input?: {
  query?: string;
  language?: string;
  limit?: number;
}): Promise<Book[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const parsed = searchBooksSchema.parse(input ?? {});
  const supabase = await createServerSupabaseClient();

  let request = supabase
    .from('books')
    .select('*')
    .order('title', { ascending: true })
    .limit(parsed.limit);

  if (parsed.language && parsed.language !== 'All') {
    request = request.eq('language', parsed.language);
  }

  const term = sanitizeSearchTerm(parsed.query);
  if (term.length > 0) {
    request = request.or(`title.ilike.%${term}%,author.ilike.%${term}%,isbn.ilike.%${term}%`);
  }

  const { data, error } = await request;
  if (error) {
    throw new Error(`Failed to search books: ${error.message}`);
  }

  return (data ?? []) as Book[];
}

export async function getBookById(bookId: string): Promise<BookWithStock | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const id = uuidSchema.parse(bookId);
  const supabase = await createServerSupabaseClient();

  const { data: book, error: bookError } = await supabase
    .from('books')
    .select('*')
    .eq('id', id)
    .maybeSingle<Book>();

  if (bookError) {
    throw new Error(`Failed to fetch book: ${bookError.message}`);
  }
  if (!book) {
    return null;
  }

  const { data: stockRows, error: stockError } = await supabase
    .from('stock')
    .select('quantity, branches(id, name, address, hours, phone)')
    .eq('book_id', id);

  if (stockError) {
    throw new Error(`Failed to fetch stock: ${stockError.message}`);
  }

  const branch_stock: BranchStockEntry[] = (stockRows ?? [])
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

  const total_stock = branch_stock.reduce((sum, entry) => sum + entry.quantity, 0);

  return {
    ...book,
    total_stock,
    branch_stock,
  };
}

export async function compareBooks(bookIds: string[]): Promise<BookWithStock[]> {
  if (!isSupabaseConfigured() || bookIds.length === 0) {
    return [];
  }

  const validatedIds = compareBooksSchema.parse(bookIds);
  const results = await Promise.all(validatedIds.map((id) => getBookById(id)));
  return results.filter((book): book is BookWithStock => book !== null);
}

export async function upsertBook(rawInput: unknown): Promise<Book> {
  await requireStaff();
  const parsed = bookUpsertSchema.parse(rawInput);
  const supabase = await createServerSupabaseClient();

  const payload = {
    title: parsed.title,
    author: parsed.author,
    isbn: parsed.isbn && parsed.isbn.length > 0 ? parsed.isbn : null,
    description: parsed.description,
    language: parsed.language,
    price: parsed.price,
  };

  if (parsed.id) {
    const { data, error } = await supabase
      .from('books')
      .update(payload)
      .eq('id', parsed.id)
      .select('*')
      .single<Book>();

    if (error) throw new Error(`Failed to update book: ${error.message}`);
    return data;
  }

  const { data, error } = await supabase
    .from('books')
    .insert(payload)
    .select('*')
    .single<Book>();

  if (error) throw new Error(`Failed to create book: ${error.message}`);
  return data;
}

export async function deleteBook(bookId: string): Promise<void> {
  await requireStaff();
  const id = uuidSchema.parse(bookId);
  const supabase = await createServerSupabaseClient();

  const { error } = await supabase.from('books').delete().eq('id', id);
  if (error) {
    throw new Error(`Failed to delete book: ${error.message}`);
  }
}
