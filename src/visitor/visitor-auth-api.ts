export type VisitorUser = { id: string; email: string | null };

export type VisitorProfile = { xp_total: number; level: number };

export type OAuthProvider = 'google' | 'github';

/** The few auth and profile calls the public site makes; tests pass a fake. */
export type VisitorAuthApi = {
  /** Calls back with the current user first, then on every change; returns the unsubscribe. */
  onChange: (listener: (user: VisitorUser | null) => void) => () => void;
  readProfile: (userId: string) => Promise<VisitorProfile | null>;
  sendLink: (email: string, redirectTo: string) => Promise<void>;
  oauth: (provider: OAuthProvider, redirectTo: string) => Promise<void>;
  signOut: () => Promise<void>;
};

export type LoadVisitorAuth = () => Promise<VisitorAuthApi | null>;

/**
 * The shared Supabase client, loaded on demand: a static import pulls @supabase/supabase-js into the public entry
 * (`scripts/check-admin-split.mjs`). Null when the build has no Supabase settings.
 */
export const loadVisitorAuth: LoadVisitorAuth = async () => {
  const { supabaseClient: client } = await import('../admin/supabase-client');
  if (!client) return null;
  return {
    onChange: (listener) => {
      const toUser = (user: { id: string; email?: string } | null | undefined) =>
        user ? { id: user.id, email: user.email ?? null } : null;
      // Supabase reports the stored session first (INITIAL_SESSION), then every change.
      const { data } = client.auth.onAuthStateChange((_event, session) => listener(toUser(session?.user)));
      return () => data.subscription.unsubscribe();
    },
    readProfile: async (userId) => {
      const { data, error } = await client.from('visitor_profile').select('xp_total, level').eq('user_id', userId).maybeSingle();
      if (error) throw error;
      return data;
    },
    sendLink: async (email, redirectTo) => {
      const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: redirectTo } });
      if (error) throw error;
    },
    oauth: async (provider, redirectTo) => {
      const { error } = await client.auth.signInWithOAuth({ provider, options: { redirectTo } });
      if (error) throw error;
    },
    signOut: async () => {
      const { error } = await client.auth.signOut();
      if (error) throw error;
    },
  };
};
