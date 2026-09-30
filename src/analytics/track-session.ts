import { STORAGE_KEYS } from './track-constants';
import { referrerHostOnly, sanitizeTrackingPath } from './track-url';

export type StorageLike = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;

export type TrackingSession = {
  id: string;
  visitorId: string;
  startedAt: string;
  landingPath: string;
  landingReferrer: string | null;
  entryLink: string;
  locale: string | null;
  deviceType: string;
};

function generateId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function deriveDeviceType(userAgent: string | null | undefined): string {
  const ua = userAgent ?? '';
  if (/Mobi|Android/i.test(ua)) return 'mobile';
  if (/Tablet|iPad/i.test(ua)) return 'tablet';
  return 'desktop';
}

export function ensureVisitorId(storage: StorageLike): string {
  const existing = storage.getItem(STORAGE_KEYS.visitorId);
  if (existing) return existing;
  const id = generateId();
  try {
    storage.setItem(STORAGE_KEYS.visitorId, id);
  } catch {
    /* storage full or private mode */
  }
  return id;
}

export function bootstrapTrackingSession(options: {
  localStorage: StorageLike;
  sessionStorage: StorageLike;
  href: string;
  referrer?: string | null;
  locale?: string | null;
  userAgent?: string | null;
}): TrackingSession {
  const visitorId = ensureVisitorId(options.localStorage);
  const existingSessionId = options.sessionStorage.getItem(STORAGE_KEYS.sessionId);
  const landingPath =
    options.sessionStorage.getItem(STORAGE_KEYS.landingPath) ??
    sanitizeTrackingPath(options.href);
  const landingReferrer =
    options.sessionStorage.getItem(STORAGE_KEYS.landingReferrer) ??
    referrerHostOnly(options.referrer) ??
    '';
  const entryLink =
    options.sessionStorage.getItem(STORAGE_KEYS.entryLink) ??
    sanitizeTrackingPath(options.href);
  const id = existingSessionId ?? generateId();
  const startedAt =
    options.sessionStorage.getItem(STORAGE_KEYS.sessionStartedAt) ??
    new Date().toISOString();

  try {
    options.sessionStorage.setItem(STORAGE_KEYS.sessionId, id);
    options.sessionStorage.setItem(STORAGE_KEYS.sessionStartedAt, startedAt);
    options.sessionStorage.setItem(STORAGE_KEYS.landingPath, landingPath);
    options.sessionStorage.setItem(STORAGE_KEYS.landingReferrer, landingReferrer);
    options.sessionStorage.setItem(STORAGE_KEYS.entryLink, entryLink);
  } catch {
    /* ignore */
  }

  return {
    id,
    visitorId,
    startedAt,
    landingPath,
    landingReferrer: landingReferrer || null,
    entryLink,
    locale: options.locale ?? null,
    deviceType: deriveDeviceType(options.userAgent),
  };
}

export function toSessionPayload(session: TrackingSession) {
  return {
    id: session.id,
    visitor_id: session.visitorId,
    started_at: session.startedAt,
    landing_path: session.landingPath,
    landing_referrer: session.landingReferrer,
    entry_link: session.entryLink,
    locale: session.locale,
    device_type: session.deviceType,
  };
}