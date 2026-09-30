import {
  ATTRIBUTION_MAX_AGE_MS,
  STORAGE_KEYS,
} from './track-constants';
import { marketingConsentAllowed } from './track-consent-gate';
import type { StorageLike } from './track-session';
import { sanitizeTrackingPath } from './track-url';

export type AttributionTouch = {
  source: string;
  medium: string | null;
  campaign: string | null;
  captured_at: string;
};

const COOKIE_NAME = 'long18_attribution';

type AttributionState = {
  first_touch: AttributionTouch | null;
  last_touch: AttributionTouch | null;
};

const REFERRER_SOURCES: [RegExp, string][] = [
  [/facebook\.com/i, 'facebook'],
  [/messenger\.com/i, 'messenger'],
  [/zalo\.me/i, 'zalo'],
  [/(^|\.)x\.com$|twitter\.com/i, 'x'],
];

function parseJson<T>(raw: string | null): T | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const part = document.cookie
    .split(';')
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : null;
}

function writeCookie(name: string, value: string, maxAgeMs: number): void {
  if (typeof document === 'undefined') return;
  const maxAgeSec = Math.floor(maxAgeMs / 1000);
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAgeSec}; SameSite=Lax`;
}

function safeRead(storage: StorageLike): AttributionState {
  const fromStorage = parseJson<AttributionState>(
    storage.getItem(STORAGE_KEYS.attribution),
  );
  if (fromStorage?.first_touch || fromStorage?.last_touch) {
    return fromStorage;
  }
  return (
    parseJson<AttributionState>(readCookie(COOKIE_NAME)) ?? {
      first_touch: null,
      last_touch: null,
    }
  );
}

function safeWrite(storage: StorageLike, state: AttributionState): void {
  const raw = JSON.stringify(state);
  try {
    storage.setItem(STORAGE_KEYS.attribution, raw);
  } catch {
    /* ignore */
  }
  writeCookie(COOKIE_NAME, raw, ATTRIBUTION_MAX_AGE_MS);
}

function mapReferrer(referrer: string | null | undefined): string {
  if (!referrer) return 'direct';
  let host: string;
  try {
    host = new URL(referrer).hostname;
  } catch {
    return 'direct';
  }
  for (const [pattern, label] of REFERRER_SOURCES) {
    if (pattern.test(host)) return label;
  }
  return host;
}

function touchFromUrl(href: string, referrer?: string | null): AttributionTouch {
  const url = new URL(href, 'http://localhost');
  const utmSource = url.searchParams.get('utm_source');
  const ref = url.searchParams.get('ref');
  const gclid = url.searchParams.get('gclid');
  const fbclid = url.searchParams.get('fbclid');

  let source = utmSource ?? ref ?? (gclid ? 'google' : null) ?? (fbclid ? 'facebook' : null);
  const medium =
    url.searchParams.get('utm_medium') ??
    (gclid ? 'cpc' : ref ? 'share' : null);

  if (!source) {
    source = mapReferrer(referrer);
  }

  return {
    source,
    medium,
    campaign: url.searchParams.get('utm_campaign'),
    captured_at: new Date().toISOString(),
  };
}

function isDirect(touch: AttributionTouch): boolean {
  return touch.source === 'direct' && !touch.medium && !touch.campaign;
}

export function captureAttributionFromUrl(options: {
  href: string;
  referrer?: string | null;
  localStorage: StorageLike;
}): AttributionState {
  if (!marketingConsentAllowed()) {
    return safeRead(options.localStorage);
  }
  const candidate = touchFromUrl(options.href, options.referrer);
  const current = safeRead(options.localStorage);
  const first = current.first_touch ?? candidate;
  let last = current.last_touch;
  if (!last) {
    last = candidate;
  } else if (!isDirect(candidate)) {
    last = candidate;
  }
  const next = { first_touch: first, last_touch: last };
  safeWrite(options.localStorage, next);
  return next;
}

export function getAttributionEventProperties(
  storage: StorageLike,
): Record<string, string> {
  const { first_touch: first, last_touch: last } = safeRead(storage);
  const out: Record<string, string> = {};
  if (first?.source) out.first_utm_source = first.source;
  if (first?.medium) out.first_utm_medium = first.medium;
  if (first?.campaign) out.first_utm_campaign = first.campaign;
  if (last?.source) out.last_utm_source = last.source;
  if (last?.medium) out.last_utm_medium = last.medium;
  if (last?.campaign) out.last_utm_campaign = last.campaign;
  return out;
}

export function clearStoredAttribution(storage: StorageLike): void {
  try {
    storage.removeItem(STORAGE_KEYS.attribution);
  } catch {
    /* ignore */
  }
  if (typeof document !== 'undefined') {
    document.cookie = `${COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
  }
}

export function attributionEntryPath(href: string): string {
  return sanitizeTrackingPath(href);
}