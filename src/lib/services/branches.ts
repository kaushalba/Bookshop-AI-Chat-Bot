import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import { uuidSchema } from '@/lib/validation/bookshop';
import type { Branch } from '@/types/database';

export async function listBranches(): Promise<Branch[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    throw new Error(`Failed to load branches: ${error.message}`);
  }

  return (data ?? []) as Branch[];
}

export async function getBranchById(branchId: string): Promise<Branch | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const id = uuidSchema.parse(branchId);
  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase
    .from('branches')
    .select('*')
    .eq('id', id)
    .maybeSingle<Branch>();

  if (error) {
    throw new Error(`Failed to load branch: ${error.message}`);
  }

  return data;
}
