import { Type, type FunctionDeclaration } from '@google/genai';
import { z } from 'zod';
import { compareBooks, getBookById, searchBooks } from '@/lib/services/books';
import { getBranchById, listBranches } from '@/lib/services/branches';
import { getBookStockByBranches } from '@/lib/services/stock';
import { searchPolicyDocuments } from '@/lib/rag/retrieve';

export const bookshopToolDeclarations: FunctionDeclaration[] = [
    {
        name: 'search_books',
        description: 'Search books by title, author, or ISBN. Returns matching books with prices and IDs.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                query: { type: Type.STRING, description: 'Search text (title, author, or ISBN)' },
                language: { type: Type.STRING, description: 'Optional language filter: English, Sinhala, or Tamil' },
            },
            required: ['query'],
        },
    },
    {
        name: 'get_book_details',
        description: 'Get full details and branch stock for a single book by its UUID.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                book_id: { type: Type.STRING, description: 'Book UUID' },
            },
            required: ['book_id'],
        },
    },
    {
        name: 'compare_books',
        description: 'Compare 2 to 3 books side by side using their UUIDs.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                book_ids: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Array of 2 or 3 book UUIDs',
                },
            },
            required: ['book_ids'],
        },
    },
    {
        name: 'check_branch_stock',
        description: 'Check which branches have a specific book in stock.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                book_id: { type: Type.STRING, description: 'Book UUID' },
            },
            required: ['book_id'],
        },
    },
    {
        name: 'get_branch_details',
        description: 'Get all bookshop branches (names, addresses, opening hours, phone numbers) or one branch by UUID.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                branch_id: { type: Type.STRING, description: 'Optional branch UUID' },
            },
        },
    },

    {
        name: 'search_policies',
        description: 'Search shop policies and info (returns, delivery, membership, events) using semantic search.',
        parameters: {
            type: Type.OBJECT,
            properties: {
                query: { type: Type.STRING, description: 'The customer question about policies, delivery, returns, membership, or events' },
            },
            required: ['query'],
        },
    },
];

export async function executeBookshopTool(
    name: string,
    rawArgs: Record<string, unknown> = {}
): Promise<unknown> {
    switch (name) {
        case 'search_books': {
            const args = z
                .object({
                    query: z.string().trim().max(120).default(''),
                    language: z.string().trim().max(40).optional(),
                })
                .parse(rawArgs);
            const books = await searchBooks({ query: args.query, language: args.language, limit: 10 });
            return { books };
        }
        case 'get_book_details': {
            const { book_id } = z.object({ book_id: z.string().uuid() }).parse(rawArgs);
            const book = await getBookById(book_id);
            return { book };
        }
        case 'compare_books': {
            const { book_ids } = z
                .object({ book_ids: z.array(z.string().uuid()).min(1).max(3) })
                .parse(rawArgs);
            const books = await compareBooks(book_ids);
            return { books };
        }
        case 'check_branch_stock': {
            const { book_id } = z.object({ book_id: z.string().uuid() }).parse(rawArgs);
            const stock = await getBookStockByBranches(book_id);
            return { stock };
        }
        case 'get_branch_details': {
            const { branch_id } = z
                .object({ branch_id: z.string().uuid().optional() })
                .parse(rawArgs);
            if (branch_id) {
                return { branch: await getBranchById(branch_id) };
            }
            return { branches: await listBranches() };
        }
        case 'search_policies': {
            const { query } = z.object({ query: z.string().trim().min(1).max(300) }).parse(rawArgs);
            const matches = await searchPolicyDocuments(query);
            return { matches };
        }
        default:
            throw new Error(`Unknown tool: ${name}`);
    }
}