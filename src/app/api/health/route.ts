import { NextResponse } from 'next/server';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createServerSupabaseClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ status: 'ok', supabase: 'not_configured' });
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { error } = await supabase.from('branches').select('id').limit(1);
    if (error) {
      return NextResponse.json(
        { status: 'degraded', supabase: 'error', message: error.message },
        { status: 503 }
      );
    }
    return NextResponse.json({ status: 'ok', supabase: 'connected' });
  } catch {
    return NextResponse.json({ status: 'degraded', supabase: 'unreachable' }, { status: 503 });
  }
}
