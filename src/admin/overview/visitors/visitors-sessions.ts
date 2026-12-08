import { identityName, type AdminVisitorIdentity } from '../../insights/visitor-identities';

export type InsightsSession = {
  id: string;
  visitor_id: string;
  user_id: string | null;
  started_at: string;
  landing_path: string;
  device_type: string | null;
};

export type ActivityRow = {
  sessionId: string;
  visitorId: string;
  displayName: string;
  avatarUrl: string | null;
  landingPath: string;
  startedAt: string;
  device: string;
  sessionCount: number;
  signedIn: boolean;
};

export function parseInsightsSessions(raw: unknown): InsightsSession[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      if (typeof row.id !== 'string' || typeof row.visitor_id !== 'string') return null;
      return {
        id: row.id,
        visitor_id: row.visitor_id,
        user_id: typeof row.user_id === 'string' ? row.user_id : null,
        started_at: typeof row.started_at === 'string' ? row.started_at : '',
        landing_path: typeof row.landing_path === 'string' ? row.landing_path : '/',
        device_type: typeof row.device_type === 'string' ? row.device_type : null,
      };
    })
    .filter((row): row is InsightsSession => row !== null);
}

export function buildActivityRows(
  sessions: InsightsSession[],
  names: Map<string, string>,
  anonymousLabel: string,
  identities: Map<string, AdminVisitorIdentity> = new Map(),
): ActivityRow[] {
  const counts = new Map<string, number>();
  for (const s of sessions) counts.set(s.visitor_id, (counts.get(s.visitor_id) ?? 0) + 1);

  return sessions.map((s) => {
    const who = s.user_id ? identities.get(s.user_id) : undefined;
    const name = (s.user_id && (identityName(who) || names.get(s.user_id))) || anonymousLabel;
    const device = s.device_type?.trim() || 'desktop';
    return {
      sessionId: s.id,
      visitorId: s.visitor_id,
      displayName: name,
      avatarUrl: who?.avatarUrl ?? null,
      landingPath: s.landing_path,
      startedAt: s.started_at,
      device,
      sessionCount: counts.get(s.visitor_id) ?? 1,
      signedIn: Boolean(s.user_id),
    };
  });
}