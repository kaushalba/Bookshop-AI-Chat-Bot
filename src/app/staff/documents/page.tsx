import { requireStaff } from '@/lib/security/roles';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { DocumentsManager } from '@/components/staff/DocumentsManager';

export const dynamic = 'force-dynamic';

export default async function StaffDocumentsPage() {
    await requireStaff();
    const supabase = await createServerSupabaseClient();
    const { data: documents } = await supabase
        .from('documents')
        .select('id, title, content, visibility, updated_at')
        .order('updated_at', { ascending: false });

    return (
        <div className="animate-fade-up space-y-6">
            <div>
                <span className="inline-block rounded-full bg-sky-100 px-3 py-0.5 text-xs font-semibold text-sky-800">
                    Staff Portal
                </span>
                <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                    Manage Shop Documents (RAG)
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                    Public documents are automatically chunked and indexed for the AI chatbot. Private documents are never indexed.
                </p>
            </div>
            <DocumentsManager initialDocuments={documents ?? []} />
        </div>
    );
}