import type { SupabaseClient } from '@supabase/supabase-js';

export type OAuthProvider = 'google' | 'github';

// Resolves once the browser has been sent to the provider; the owner check still runs in the guard.
export async function loginWithProvider(
  client: Pick<SupabaseClient, 'auth'>,
  provider: OAuthProvider,
  origin: string,
): Promise<{ success: boolean; error?: { message?: string } }> {
  const { error } = await client.auth.signInWithOAuth({
    provider,
    options: { redirectTo: `${origin}/admin/` },
  });
  if (error) {
    return { success: false, error };
  }
  return { success: true };
}
