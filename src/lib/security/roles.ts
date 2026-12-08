import { redirect } from 'next/navigation';
import { isSupabaseConfigured } from '@/lib/supabase/env';
import { createServerSupabaseClient } from '@/lib/supabase/server';
import type { Profile } from '@/types/database';

export async function getCurrentUserProfile(): Promise<{
  userId: string;
  email: string | null;
  profile: Profile | null;
} | null> {
  if (!isSupabaseConfigured()) {
    return null;
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return null;
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .maybeSingle<Profile>();

  return {
    userId: user.id,
    email: user.email ?? null,
    profile: profile ?? null,
  };
}

export async function requireStaff(): Promise<{
  userId: string;
  email: string | null;
  profile: Profile;
}> {
  const session = await getCurrentUserProfile();
  if (!session) {
    redirect('/login');
  }

  if (!session.profile || session.profile.role !== 'staff') {
    redirect('/?error=forbidden');
  }

  return {
    userId: session.userId,
    email: session.email,
    profile: session.profile,
  };
}
