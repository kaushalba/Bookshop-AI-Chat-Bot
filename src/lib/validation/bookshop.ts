import { z } from 'zod';

export const uuidSchema = z.string().uuid('Invalid record ID format');

export const searchBooksSchema = z.object({
  query: z.string().trim().max(120).optional().default(''),
  language: z.string().trim().max(40).optional(),
  limit: z.number().int().min(1).max(50).optional().default(24),
});

export const compareBooksSchema = z
  .array(uuidSchema)
  .min(1, 'Select at least 1 book to compare')
  .max(3, 'You can compare up to 3 books side by side');

export const bookUpsertSchema = z.object({
  id: uuidSchema.optional(),
  title: z.string().trim().min(1, 'Title is required').max(200),
  author: z.string().trim().min(1, 'Author is required').max(150),
  isbn: z.string().trim().max(32).optional().nullable(),
  description: z.string().trim().max(2000).default(''),
  language: z.string().trim().min(1).max(40).default('English'),
  price: z.coerce.number().min(0, 'Price cannot be negative').max(1000000),
});

export const stockUpsertSchema = z.object({
  book_id: uuidSchema,
  branch_id: uuidSchema,
  quantity: z.coerce.number().int().min(0, 'Quantity cannot be negative').max(100000),
});

export const authCredentialsSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128),
  fullName: z.string().trim().max(120).optional(),
});
