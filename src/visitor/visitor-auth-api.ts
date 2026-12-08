import { identityFromMetadata, type VisitorIdentity } from './visitor-identity';

/** The account, with the name and picture Google or GitHub shared (null for an email sign-in). */
export type VisitorUser = { id: string; email: string | null } & VisitorIdentity;

export type VisitorProfile = { xp_total: number; level: number };

export type OAuthProvider = 'google' | 'github';

/** One row of `xp_award`, readable by its own visitor (RLS `xp_award_select_own`). */
export type VisitorAward = { rule_key: string; subject_key: string; xp: number; awarded_at: string };

/** The few auth and profile calls the public site makes; tests pass a fake. */
export type VisitorAuthApi = {
  /** Calls back with the current user first, then on every change; returns the unsubscribe. */
  onChange: (listener: (user: VisitorUser | null) => void) => () => void;
  readProfile: (userId: string) => Promise<VisitorProfile | null>;
  sendLink: (email: string, redirectTo: string) => Promise<void>;
  oauth: (provider: OAuthProvider, redirectTo: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** The account's awards, in no set order. */
  readAwards: (userId: string) => Promise<VisitorAward[]>;
  /** `delete_my_account`, then drops the session this browser holds. */
  deleteAccount: () => Promise<void>;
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
      const toUser = (user: { id: string; email?: string; user_metadata?: Record<string, unknown> } | null | undefined) =>
        user ? { id: user.id, email: user.email ?? null, ...identityFromMetadata(user.user_metadata) } : null;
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
    readAwards: async (userId) => {
      const { data, error } = await client
        .from('xp_award')
        .select('rule_key, subject_key, xp, awarded_at')
        .eq('user_id', userId);
      if (error) throw error;
      return data ?? [];
    },
    deleteAccount: async () => {
      const { error } = await client.rpc('delete_my_account');
      if (error) throw error;
      // The user is gone, so the logout call answers 403; supabase-js clears the stored session all the same.
      await client.auth.signOut({ scope: 'local' });
    },
  };
};
