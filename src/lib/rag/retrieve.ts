import { createServerSupabaseClient } from '@/lib/supabase/server';
import { embedText } from '@/lib/rag/embed';

export interface RetrievedChunk {
  id: string;
  document_id: string;
  title: string;
  content: string;
  similarity: number;
}

export async function searchPolicyDocuments(query: string): Promise<RetrievedChunk[]> {
  const embedding = await embedText(query);
  const supabase = await createServerSupabaseClient();

  const { data, error } = await supabase.rpc('match_document_chunks', {
    query_embedding: embedding,
    match_threshold: 0.45,
    match_count: 4,
  });

  if (error) {
    throw new Error(`RAG search failed: ${error.message}`);
  }

  return (data ?? []) as RetrievedChunk[];
}