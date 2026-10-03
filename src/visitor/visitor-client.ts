import {
  visitorProfileRowSchema,
  type VisitorProfileRow,
} from '../content/schema/progression-visitor-profile';
import { xpAwardRowSchema } from '../content/schema/progression-xp-award';
import { xpLevelRowSchema } from '../content/schema/progression-xp-level';
import { xpRuleRowSchema } from '../content/schema/progression-xp-rule';
import type { Locale } from '../i18n';
import type { VisitorOAuthProvider } from './visitor-auth-flags';
import { visitorProgress } from './visitor-progress';
import type { VisitorDbClient } from './visitor-supabase';
import type { PortfolioVisitorDetail, VisitorSnapshot } from './visitor-types';

const VISITOR_EVENT = 'portfolio:visitor';

export type VisitorClient = ReturnType<typeof createVisitorClient>;

function displayNameFromAuth(
  metadata: Record<string, unknown> | undefined,
  email: string | undefined,
): string {
  const fromMeta = metadata?.full_name ?? metadata?.name;
  if (typeof fromMeta === 'string' && fromMeta.trim()) {
    return fromMeta.trim();
  }
  if (email) {
    return email.split('@')[0] ?? 'Visitor';
  }
  return 'Visitor';
}

function dispatchVisitorDetail(detail: PortfolioVisitorDetail): void {
  if (typeof window === 'undefined') {
    return;
  }
  window.dispatchEvent(
    new CustomEvent(VISITOR_EVENT, { detail, bubbles: true }),
  );
}

export function createVisitorClient(client: VisitorDbClient) {
  const getRedirectOrigin = () =>
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost';

  const readCatalog = async () => {
    const [levelsRes, rulesRes] = await Promise.all([
      client.from('xp_level').select('*').order('level'),
      client.from('xp_rule').select('*').eq('enabled', true).order('sort'),
    ]);
    const levels = (levelsRes.data ?? [])
      .map((row) => xpLevelRowSchema.safeParse(row))
      .filter((r) => r.success)
      .map((r) => r.data);
    const rules = (rulesRes.data ?? [])
      .map((row) => xpRuleRowSchema.safeParse(row))
      .filter((r) => r.success)
      .map((r) => r.data);
    return { levels, rules };
  };

  const readProfileRow = async (userId: string): Promise<VisitorProfileRow | null> => {
    const { data, error } = await client
      .from('visitor_profile')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();
    if (error || !data) {
      return null;
    }
    const parsed = visitorProfileRowSchema.safeParse(data);
    return parsed.success ? parsed.data : null;
  };

  const emptySnapshot = async (locale: Locale): Promise<VisitorSnapshot> => {
    const { levels, rules } = await readCatalog();
    return {
      signedIn: false,
      profile: null,
      levels,
      rules,
      awards: [],
      progress: visitorProgress(levels, 0, locale),
    };
  };

  const loadSnapshot = async (locale: Locale): Promise<VisitorSnapshot> => {
    const { data: sessionData } = await client.auth.getSession();
    const session = sessionData.session;
    if (!session) {
      return emptySnapshot(locale);
    }

    const user = session.user;
    const [{ levels, rules }, profileRow, awardsRes] = await Promise.all([
      readCatalog(),
      readProfileRow(user.id),
      client.from('xp_award').select('*').eq('user_id', user.id),
    ]);

    const awards = (awardsRes.data ?? [])
      .map((row) => xpAwardRowSchema.safeParse(row))
      .filter((r) => r.success)
      .map((r) => r.data);

    const xp = profileRow?.xp_total ?? 0;
    const progress = visitorProgress(levels, xp, locale);
    const snapshot: VisitorSnapshot = {
      signedIn: true,
      userId: user.id,
      email: user.email ?? undefined,
      profile: profileRow,
      levels,
      rules,
      awards,
      progress,
    };

    const level = profileRow?.level ?? 1;
    const next = levels.find((row) => row.level === level + 1);
    dispatchVisitorDetail({
      level,
      xp,
      nextLevelXp: next?.xp_required ?? null,
      progressPercent: progress.progressPercent,
    });

    return snapshot;
  };

  return {
    getSession: () => client.auth.getSession(),
    onAuthStateChange: (
      cb: (signedIn: boolean) => void,
    ) =>
      client.auth.onAuthStateChange((_event, session) => {
        cb(Boolean(session));
      }),
    signInWithEmail: async (email: string, redirectPath: string) => {
      const redirectTo = `${getRedirectOrigin()}${redirectPath}`;
      return client.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: redirectTo },
      });
    },
    signInWithOAuth: async (provider: VisitorOAuthProvider, redirectPath: string) => {
      const redirectTo = `${getRedirectOrigin()}${redirectPath}`;
      return client.auth.signInWithOAuth({
        provider,
        options: { redirectTo },
      });
    },
    signOut: () => client.auth.signOut(),
    deleteMyAccount: () => client.rpc('delete_my_account'),
    loadSnapshot,
    fallbackDisplayName: (
      profile: VisitorProfileRow | null,
      metadata: Record<string, unknown> | undefined,
      email: string | undefined,
    ) => profile?.display_name ?? displayNameFromAuth(metadata, email),
    noteAnonymousLinkGap: () => {
      // shortcut: migration has no link RPC; analytics bead owns merge on sign-in
    },
  };
}