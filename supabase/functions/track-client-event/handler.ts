import { ALLOWED_TRACKING_EVENT_NAMES } from './allowlist.ts';
import {
  clientHintsPatch,
  isPublicIp,
  type ClientHintsInput,
  type NetworkContext,
  type SessionContext,
  sessionContext,
} from './visitor-context.ts';
import { awardXpForEvents, type XpAwardDeps, type XpAwardResult } from './xp-awards.ts';

export { ALLOWED_TRACKING_EVENT_NAMES };

const ALLOWED_ORIGINS = new Set([
  'https://long18.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

const SERVER_ONLY_EVENTS = new Set(['xp_awarded', 'level_reached']);

/** Events that trigger project play count increment. */
const PLAY_COUNT_EVENTS = new Set(['project_play']);

const BLOCKED_PROPERTY_KEYS = new Set([
  'password',
  'token',
  'secret',
  'key',
  'auth',
  'session',
  'email',
  'message',
  'comment',
  'note',
  'content',
  'access_token',
  'refresh_token',
]);

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export const RATE_LIMIT_PER_SESSION = 120;
export const RATE_LIMIT_PER_IP = 600;

export type TrackingSessionInput = {
  id: string;
  visitor_id: string;
  landing_path?: string;
  landing_referrer?: string | null;
  entry_link?: string;
  device_type?: string | null;
  locale?: string | null;
  viewport?: string | null;
  timezone?: string | null;
  device_model?: string | null;
  ua_platform?: string | null;
  ua_platform_version?: string | null;
  ua_brands?: { brand: string; version: string }[] | null;
  /** `experience` when the visitor accepted Experience tracking. */
  privacy_tier?: string | null;
};

export type TrackingEventInput = {
  event_name: string;
  page_path: string;
  properties?: Record<string, unknown> | null;
  occurred_at?: string;
};

export type TrackRequestBody = {
  session?: TrackingSessionInput;
  events?: TrackingEventInput[];
  /** The visitor's token, for an unload beacon (`navigator.sendBeacon` cannot set headers). */
  access_token?: unknown;
};

export type TrackInsertRow = {
  session_id: string;
  visitor_id: string;
  user_id: string | null;
  event_name: string;
  page_path: string;
  properties: Record<string, unknown>;
  occurred_at: string;
};

export type TrackClientEventDeps = XpAwardDeps & {
  allowlist: ReadonlySet<string>;
  hashValue: (value: string, salt: string) => Promise<string>;
  ipHashSalt: string;
  countSessionEventsLastMinute: (sessionId: string) => Promise<number>;
  countIpEventsLastMinute: (ipHash: string) => Promise<number>;
  isIgnoredUser: (userId: string | null) => Promise<boolean>;
  resolveUserId: (accessToken: string | null) => Promise<string | null>;
  upsertSession: (input: {
    session: TrackingSessionInput;
    userId: string | null;
    ipHash: string | null;
    userAgentHash: string | null;
    /** Full place/browser context on `session_started`; later batches may pass a Client Hints patch only. */
    context: SessionContext | null;
  }) => Promise<void>;
  lookupNetwork: (ip: string) => Promise<NetworkContext | null>;
  insertEvents: (rows: TrackInsertRow[]) => Promise<void>;
  incrementProjectPlayCount: (projectId: string) => Promise<void>;
  mergeAnonymousVisitor: (visitorId: string, userId: string) => Promise<void>;
  now: () => Date;
};

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Content-Type': 'application/json',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(origin),
  });
}

function normalizeText(value: string | null | undefined, max = 512): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  return trimmed.slice(0, max);
}

function sanitizeProperties(
  input: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
  if (!input) return {};
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    const lower = key.toLowerCase();
    if (BLOCKED_PROPERTY_KEYS.has(lower)) continue;
    if (typeof value === 'string') {
      out[key] = value.slice(0, 1024);
    } else if (value === null || typeof value === 'number' || typeof value === 'boolean') {
      out[key] = value;
    }
  }
  return out;
}

export async function handleTrackClientEvent(
  req: Request,
  deps: TrackClientEventDeps,
): Promise<Response> {
  const origin = req.headers.get('Origin');

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405, origin);
  }

  let body: TrackRequestBody;
  try {
    body = (await req.json()) as TrackRequestBody;
  } catch {
    return json({ error: 'invalid_json' }, 400, origin);
  }

  const session = body.session;
  const events = body.events ?? [];
  if (!session || events.length === 0) {
    return json({ error: 'missing_session_or_events' }, 400, origin);
  }
  if (!UUID_RE.test(session.id)) {
    return json({ error: 'invalid_session_id' }, 400, origin);
  }
  const visitorId = normalizeText(session.visitor_id, 128);
  if (!visitorId) {
    return json({ error: 'invalid_visitor_id' }, 400, origin);
  }

  const clientIp =
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ??
    req.headers.get('cf-connecting-ip') ??
    '0.0.0.0';
  const userAgent = req.headers.get('user-agent') ?? '';
  const ipHash = await deps.hashValue(clientIp, deps.ipHashSalt);
  const userAgentHash = userAgent
    ? await deps.hashValue(userAgent, deps.ipHashSalt)
    : null;

  // A beacon sent as the page closes carries the token in its body; it is checked like the header's.
  const accessToken = normalizeText(
    req.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') ??
      (typeof body.access_token === 'string' ? body.access_token : null),
    8192,
  );
  const userId = await deps.resolveUserId(accessToken);
  if (await deps.isIgnoredUser(userId)) {
    return json({ accepted: 0, skipped: 'ignored_user' }, 202, origin);
  }

  // If user is identified and session has anonymous visitor_id, merge their history
  if (userId && visitorId) {
    await deps.mergeAnonymousVisitor(visitorId, userId);
  }

  const sessionCount = await deps.countSessionEventsLastMinute(session.id);
  const ipCount = await deps.countIpEventsLastMinute(ipHash);
  const projectedSession = sessionCount + events.length;
  const projectedIp = ipCount + events.length;
  if (
    projectedSession > RATE_LIMIT_PER_SESSION ||
    projectedIp > RATE_LIMIT_PER_IP
  ) {
    return json({ error: 'rate_limited' }, 429, origin);
  }

  const acceptedRows: TrackInsertRow[] = [];
  const rejected: string[] = [];
  const nowIso = deps.now().toISOString();

  for (const event of events) {
    const name = normalizeText(event.event_name, 128);
    const pagePath = normalizeText(event.page_path, 1024);
    if (!name || !pagePath) {
      rejected.push(event.event_name ?? '(empty)');
      continue;
    }
    if (SERVER_ONLY_EVENTS.has(name)) {
      rejected.push(name);
      continue;
    }
    if (!deps.allowlist.has(name)) {
      rejected.push(name);
      continue;
    }
    acceptedRows.push({
      session_id: session.id,
      visitor_id: visitorId,
      user_id: userId,
      event_name: name,
      page_path: pagePath,
      properties: sanitizeProperties(event.properties),
      occurred_at: event.occurred_at ?? nowIso,
    });
  }

  if (acceptedRows.length === 0) {
    return json({ accepted: 0, rejected }, 422, origin);
  }

  const hints: ClientHintsInput = {
    device_model: session.device_model,
    ua_platform: session.ua_platform,
    ua_platform_version: session.ua_platform_version,
    ua_brands: session.ua_brands,
  };
  const hasHints = Boolean(
    normalizeText(session.device_model, 120) ||
      normalizeText(session.ua_platform, 120) ||
      (Array.isArray(session.ua_brands) && session.ua_brands.length > 0),
  );

  let context: SessionContext | null = null;
  if (acceptedRows.some((row) => row.event_name === 'session_started')) {
    const network = isPublicIp(clientIp) ? await deps.lookupNetwork(clientIp).catch(() => null) : null;
    context = sessionContext(userAgent, network, session.privacy_tier === 'experience', hints);
  } else if (hasHints) {
    // Late Client Hints after session_started: only patch fields hints provide (keep stored UA values).
    context = clientHintsPatch(hints) as SessionContext;
  }

  await deps.upsertSession({
    session,
    userId,
    ipHash,
    userAgentHash,
    context,
  });
  await deps.insertEvents(acceptedRows);

  // Increment play_count for project_play events
  for (const row of acceptedRows) {
    if (PLAY_COUNT_EVENTS.has(row.event_name)) {
      const projectId = row.properties?.project_id as string | undefined;
      if (projectId) {
        await deps.incrementProjectPlayCount(projectId);
      }
    }
  }

  // XP is kept only for a signed-in visitor who accepted Experience tracking (D66). The events are stored
  // already, so a failure here is logged and never turns into an error the client would retry.
  let awards: XpAwardResult[] = [];
  if (userId && session.privacy_tier === 'experience') {
    try {
      awards = await awardXpForEvents(deps, userId, visitorId, acceptedRows);
    } catch (error) {
      console.error('Failed to award XP:', error);
    }
  }

  return json({ accepted: acceptedRows.length, rejected, awards }, 200, origin);
}