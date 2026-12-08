import { createClient } from 'npm:@supabase/supabase-js@2';

import { parseNetworkLookup, type SessionContext } from './visitor-context.ts';
import {
  ALLOWED_TRACKING_EVENT_NAMES,
  handleTrackClientEvent,
  type TrackClientEventDeps,
  type TrackInsertRow,
  type TrackingSessionInput,
} from './handler.ts';

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const ipHashSalt = Deno.env.get('TRACKING_IP_HASH_SALT') ?? 'local-dev-salt';

function buildDeps(req: Request): TrackClientEventDeps {
  const service = createClient(supabaseUrl, serviceRoleKey);

  return {
    allowlist: new Set(ALLOWED_TRACKING_EVENT_NAMES),
    ipHashSalt,
    hashValue: async (value, salt) => {
      const data = new TextEncoder().encode(`${salt}:${value}`);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    },
    countSessionEventsLastMinute: async (sessionId) => {
      const since = new Date(Date.now() - 60_000).toISOString();
      const { count, error } = await service
        .from('user_tracking_events')
        .select('id', { count: 'exact', head: true })
        .eq('session_id', sessionId)
        .gte('occurred_at', since);
      if (error) return 0;
      return count ?? 0;
    },
    countIpEventsLastMinute: async (ipHash) => {
      const since = new Date(Date.now() - 60_000).toISOString();
      const { data: sessions, error: sessionError } = await service
        .from('user_tracking_sessions')
        .select('id')
        .eq('ip_hash', ipHash)
        .gte('last_seen_at', since);
      if (sessionError || !sessions?.length) return 0;
      const ids = sessions.map((row) => row.id as string);
      const { count, error } = await service
        .from('user_tracking_events')
        .select('id', { count: 'exact', head: true })
        .in('session_id', ids)
        .gte('occurred_at', since);
      if (error) return 0;
      return count ?? 0;
    },
    isIgnoredUser: async (userId) => {
      if (!userId) return false;
      const { data, error } = await service
        .from('user_tracking_ignored_users')
        .select('user_id')
        .eq('user_id', userId)
        .maybeSingle();
      return !error && Boolean(data);
    },
    resolveUserId: async (accessToken) => {
      if (!accessToken) return null;
      const userClient = createClient(
        supabaseUrl,
        Deno.env.get('SUPABASE_ANON_KEY') ?? '',
        { global: { headers: { Authorization: `Bearer ${accessToken}` } } },
      );
      const { data, error } = await userClient.auth.getUser();
      if (error || !data.user) return null;
      return data.user.id;
    },
    lookupNetwork: async (ip) => {
      // shortcut: ipapi.co free tier (1000 lookups a day, one per new session), swap for a paid source if traffic outgrows it.
      const res = await fetch(`https://ipapi.co/${encodeURIComponent(ip)}/json/`, {
        signal: AbortSignal.timeout(1500),
        headers: { 'User-Agent': 'portfolio-tracking' },
      });
      return res.ok ? parseNetworkLookup(await res.json()) : null;
    },
    upsertSession: async ({ session, userId, ipHash, userAgentHash, context }) => {
      const row = sessionRow(session, userId, ipHash, userAgentHash, context);
      const { error } = await service.from('user_tracking_sessions').upsert(row, {
        onConflict: 'id',
      });
      if (error) throw error;
    },
    insertEvents: async (rows: TrackInsertRow[]) => {
      const { error } = await service.from('user_tracking_events').insert(rows);
      if (error) throw error;
    },
    incrementProjectPlayCount: async (projectId) => {
      const { error } = await service.rpc('increment_project_play_count', {
        project_id: projectId,
      });
      if (error) throw error;
    },
    mergeAnonymousVisitor: async (visitorId, userId) => {
      const { error } = await service.rpc('merge_anonymous_visitor', {
        p_visitor_id: visitorId,
        p_user_id: userId,
      });
      if (error) {
        console.error('Failed to merge anonymous visitor:', error);
      }
    },
    loadXpRules: async () => {
      // The rules are public: the anon key reads them wherever the service role lacks the grant (local stacks).
      const anon = createClient(supabaseUrl, Deno.env.get('SUPABASE_ANON_KEY') ?? '');
      const { data, error } = await anon.from('xp_rule').select('key, event_names, counted').eq('enabled', true);
      if (error) throw error;
      return data ?? [];
    },
    loadVisitorXpEvents: async (visitorId, eventNames) => {
      // Only Experience sessions share a visitor id across visits; anonymous telemetry uses one per session.
      const { data, error } = await service
        .from('user_tracking_events')
        .select('event_name, properties')
        .eq('visitor_id', visitorId)
        .in('event_name', eventNames)
        .order('occurred_at', { ascending: true })
        .limit(1000);
      if (error) throw error;
      return data ?? [];
    },
    awardXp: async (ruleKey, subjectKey, userId) => {
      const { data, error } = await service.rpc('award_xp', {
        p_rule_key: ruleKey,
        p_subject_key: subjectKey,
        p_user_id: userId,
      });
      if (error) throw error;
      return data;
    },
    now: () => new Date(),
  };
}

function sessionRow(
  session: TrackingSessionInput,
  userId: string | null,
  ipHash: string | null,
  userAgentHash: string | null,
  context: SessionContext | null,
) {
  const landingPath = session.landing_path?.trim() || '/';
  const entryLink = session.entry_link?.trim() || landingPath;
  return {
    id: session.id,
    visitor_id: session.visitor_id.trim(),
    user_id: userId,
    landing_path: landingPath,
    landing_referrer: session.landing_referrer ?? null,
    entry_link: entryLink,
    device_type: session.device_type ?? null,
    locale: session.locale ?? null,
    ip_hash: ipHash,
    user_agent_hash: userAgentHash,
    last_seen_at: new Date().toISOString(),
    // Columns left out of the row keep their stored values on upsert.
    ...(context ?? {}),
    ...(session.viewport ? { viewport: session.viewport.slice(0, 20) } : {}),
    ...(session.timezone ? { timezone: session.timezone.slice(0, 64) } : {}),
  };
}

Deno.serve((req) => handleTrackClientEvent(req, buildDeps(req)));