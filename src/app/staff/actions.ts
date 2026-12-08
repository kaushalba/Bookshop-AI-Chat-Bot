'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { deleteBook, upsertBook } from '@/lib/services/books';
import { upsertStock } from '@/lib/services/stock';

export async function saveBookAction(formData: FormData): Promise<void> {
  const id = formData.get('id');

  try {
    await upsertBook({
      id: typeof id === 'string' && id.length > 0 ? id : undefined,
      title: formData.get('title'),
      author: formData.get('author'),
      isbn: formData.get('isbn'),
      description: formData.get('description'),
      language: formData.get('language'),
      price: formData.get('price'),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to save book';
    redirect(`/staff/books?error=${encodeURIComponent(message)}`);
  }

  revalidatePath('/books');
  revalidatePath('/staff/books');
  redirect('/staff/books?saved=1');
}

export async function deleteBookAction(formData: FormData): Promise<void> {
  const id = formData.get('id');
  if (typeof id !== 'string') {
    redirect('/staff/books?error=Missing+book+ID');
  }

  try {
    await deleteBook(id);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to delete book';
    redirect(`/staff/books?error=${encodeURIComponent(message)}`);
  }

  revalidatePath('/books');
  revalidatePath('/staff/books');
  redirect('/staff/books?saved=1');
}

export async function saveStockAction(formData: FormData): Promise<void> {
  try {
    await upsertStock({
      book_id: formData.get('book_id'),
      branch_id: formData.get('branch_id'),
      quantity: formData.get('quantity'),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to update stock';
    redirect(`/staff/stock?error=${encodeURIComponent(message)}`);
  }

  revalidatePath('/books');
  revalidatePath('/staff/stock');
  redirect('/staff/stock?saved=1');
}
