import { createClient } from '@supabase/supabase-js';
import { getSupabasePublicEnv } from './env';

/**
 * Server-only Supabase admin client using the service role key.
 * Never import this file into Client Components.
 */
export function createAdminSupabaseClient() {
  if (typeof window !== 'undefined') {
    throw new Error('createAdminSupabaseClient must never run in the browser.');
  }

  const env = getSupabasePublicEnv();
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!env || !serviceRoleKey || serviceRoleKey.includes('your-supabase-service-role-key')) {
    throw new Error('Supabase service role environment variables are not configured.');
  }

  return createClient(env.url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
