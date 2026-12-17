import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getCurrentUserProfile } from '@/lib/security/roles';
import { createAdminSupabaseClient } from '@/lib/supabase/admin';
import { chunkText } from '@/lib/rag/chunk';
import { embedText } from '@/lib/rag/embed';

const docSchema = z.object({
    id: z.string().uuid().optional(),
    title: z.string().trim().min(1).max(200),
    content: z.string().trim().min(1).max(10000),
    visibility: z.enum(['public', 'private']).default('public'),
});

export async function POST(request: Request) {
    const session = await getCurrentUserProfile();
    if (!session || session.profile?.role !== 'staff') {
        return NextResponse.json({ error: 'Forbidden: staff only' }, { status: 403 });
    }

    const body = await request.json();
    const parsed = docSchema.safeParse(body);
    if (!parsed.success) {
        return NextResponse.json({ error: parsed.error.issues[0]?.message ?? 'Invalid input' }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();
    const { id, title, content, visibility } = parsed.data;

    const { data: doc, error: docError } = id
        ? await admin.from('documents').update({ title, content, visibility }).eq('id', id).select('*').single()
        : await admin.from('documents').insert({ title, content, visibility }).select('*').single();

    if (docError || !doc) {
        return NextResponse.json({ error: docError?.message ?? 'Failed to save document' }, { status: 500 });
    }

    // Always remove old chunks when a document changes
    await admin.from('document_chunks').delete().eq('document_id', doc.id);

    // Only index 'public' documents into pgvector
    let chunkCount = 0;
    if (visibility === 'public') {
        const pieces = chunkText(content);
        const rows = await Promise.all(
            pieces.map(async (piece) => ({
                document_id: doc.id,
                content: piece,
                embedding: await embedText(piece),
            }))
        );
        if (rows.length > 0) {
            const { error: chunkErr } = await admin.from('document_chunks').insert(rows);
            if (chunkErr) {
                return NextResponse.json({ error: chunkErr.message }, { status: 500 });
            }
            chunkCount = rows.length;
        }
    }

    return NextResponse.json({ document: doc, indexedChunks: chunkCount });
}

export async function DELETE(request: Request) {
    const session = await getCurrentUserProfile();
    if (!session || session.profile?.role !== 'staff') {
        return NextResponse.json({ error: 'Forbidden: staff only' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const id = z.string().uuid().safeParse(searchParams.get('id'));
    if (!id.success) {
        return NextResponse.json({ error: 'Valid document ID required' }, { status: 400 });
    }

    const admin = createAdminSupabaseClient();
    const { error } = await admin.from('documents').delete().eq('id', id.data);
    if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
}