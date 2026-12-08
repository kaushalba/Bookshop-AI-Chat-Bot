import { describe, expect, it } from 'vitest';
import {
  authCredentialsSchema,
  bookUpsertSchema,
  compareBooksSchema,
  searchBooksSchema,
  stockUpsertSchema,
} from '@/lib/validation/bookshop';

const UUID_1 = '11111111-1111-4111-8111-111111111111';
const UUID_2 = '22222222-2222-4222-8222-222222222222';
const UUID_3 = '33333333-3333-4333-8333-333333333333';
const UUID_4 = '44444444-4444-4444-8444-444444444444';

describe('Part 1 Input Validation Schemas', () => {
  it('accepts valid search parameters and applies defaults', () => {
    const parsed = searchBooksSchema.parse({ query: '  Gamperaliya  ' });
    expect(parsed.query).toBe('Gamperaliya');
    expect(parsed.limit).toBe(24);
  });

  it('enforces 1 to 3 valid UUIDs in compareBooksSchema', () => {
    expect(() => compareBooksSchema.parse([])).toThrow();
    expect(() => compareBooksSchema.parse(['not-a-uuid'])).toThrow();
    expect(() => compareBooksSchema.parse([UUID_1, UUID_2, UUID_3, UUID_4])).toThrow();

    const valid = compareBooksSchema.parse([UUID_1, UUID_2, UUID_3]);
    expect(valid).toHaveLength(3);
  });

  it('rejects negative book prices and empty titles', () => {
    expect(() =>
      bookUpsertSchema.parse({
        title: '',
        author: 'Author',
        price: 100,
      })
    ).toThrow();

    expect(() =>
      bookUpsertSchema.parse({
        title: 'Valid Title',
        author: 'Author',
        price: -50,
      })
    ).toThrow();

    const ok = bookUpsertSchema.parse({
      title: 'Madol Doova',
      author: 'Martin Wickramasinghe',
      language: 'Sinhala',
      price: '1200.50',
    });
    expect(ok.price).toBe(1200.5);
  });

  it('rejects negative or fractional stock quantities', () => {
    expect(() =>
      stockUpsertSchema.parse({
        book_id: UUID_1,
        branch_id: UUID_2,
        quantity: -1,
      })
    ).toThrow();

    expect(() =>
      stockUpsertSchema.parse({
        book_id: UUID_1,
        branch_id: UUID_2,
        quantity: 2.5,
      })
    ).toThrow();

    const ok = stockUpsertSchema.parse({
      book_id: UUID_1,
      branch_id: UUID_2,
      quantity: '15',
    });
    expect(ok.quantity).toBe(15);
  });

  it('validates auth credentials', () => {
    expect(() =>
      authCredentialsSchema.parse({ email: 'bad-email', password: '123' })
    ).toThrow();

    const ok = authCredentialsSchema.parse({
      email: 'reader@bookshop.lk',
      password: 'password123',
      fullName: 'Reader',
    });
    expect(ok.email).toBe('reader@bookshop.lk');
  });
});
