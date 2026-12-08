/** Session context the edge derives per visit: browser and OS from the user agent, place and network from the IP. */

export type NetworkContext = { country: string | null; city: string | null; network_org: string | null };

export type SessionContext = Partial<NetworkContext> & { browser: string | null; os: string | null };

const BROWSERS: [RegExp, string][] = [
  [/edg\//i, 'Edge'],
  [/opr\/|opera/i, 'Opera'],
  [/samsungbrowser/i, 'Samsung Internet'],
  [/coc_coc|coccoc/i, 'Cốc Cốc'],
  [/zalo/i, 'Zalo in-app'],
  [/fban|fbav|instagram/i, 'Facebook in-app'],
  [/linkedinapp/i, 'LinkedIn in-app'],
  [/firefox|fxios/i, 'Firefox'],
  [/chrome|crios/i, 'Chrome'],
  [/safari/i, 'Safari'],
];

const SYSTEMS: [RegExp, string][] = [
  [/iphone|ipad|ipod/i, 'iOS'],
  [/android/i, 'Android'],
  [/windows/i, 'Windows'],
  [/mac os x|macintosh/i, 'macOS'],
  [/cros/i, 'ChromeOS'],
  [/linux/i, 'Linux'],
];

const BOTS = /bot|crawler|spider|headless|lighthouse|preview/i;

const first = (ua: string, table: [RegExp, string][]) => table.find(([re]) => re.test(ua))?.[1] ?? null;

/** Browser family and OS, enough to tell visitors apart; never a fingerprint. */
export function parseUserAgent(ua: string): { browser: string | null; os: string | null } {
  if (!ua) return { browser: null, os: null };
  return { browser: BOTS.test(ua) ? 'Bot' : first(ua, BROWSERS), os: first(ua, SYSTEMS) };
}

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, 120) : null);

/** Reads an ipapi.co `/json/` answer; an error answer gives null. */
export function parseNetworkLookup(body: unknown): NetworkContext | null {
  if (!body || typeof body !== 'object') return null;
  const row = body as Record<string, unknown>;
  if (row.error) return null;
  return { country: text(row.country_name), city: text(row.city), network_org: text(row.org) };
}

/** Private, loopback and unknown addresses are not looked up. */
export function isPublicIp(ip: string): boolean {
  if (!ip || ip === '0.0.0.0' || ip === '::1') return false;
  return !/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.|fc|fd|fe80)/i.test(ip);
}

/**
 * City and network name only with Experience consent; a visit without it keeps the country alone.
 * The IP is used for the lookup and then dropped.
 */
export function sessionContext(ua: string, network: NetworkContext | null, experience: boolean): SessionContext {
  const context: SessionContext = parseUserAgent(ua);
  if (!network) return context;
  context.country = network.country;
  if (experience) {
    context.city = network.city;
    context.network_org = network.network_org;
  }
  return context;
}
