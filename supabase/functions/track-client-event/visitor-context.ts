/** Session context the edge derives per visit: browser and OS from the user agent or Client Hints, place and network from the IP. */

export type NetworkContext = { country: string | null; city: string | null; network_org: string | null };

export type SessionContext = Partial<NetworkContext> & {
  browser: string | null;
  os: string | null;
  device_model?: string | null;
};

/** Fields the client may send from `navigator.userAgentData.getHighEntropyValues`. */
export type ClientHintsInput = {
  device_model?: string | null;
  ua_platform?: string | null;
  ua_platform_version?: string | null;
  ua_brands?: { brand: string; version: string }[] | null;
};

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

const GREASE = /^not[ ;]/i;

const first = (ua: string, table: [RegExp, string][]) => table.find(([re]) => re.test(ua))?.[1] ?? null;

/** Browser family and OS, enough to tell visitors apart; never a fingerprint. */
export function parseUserAgent(ua: string): { browser: string | null; os: string | null } {
  if (!ua) return { browser: null, os: null };
  return { browser: BOTS.test(ua) ? 'Bot' : first(ua, BROWSERS), os: first(ua, SYSTEMS) };
}

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim().slice(0, 120) : null);

/** Brand + major version from fullVersionList; skips GREASE "Not A;Brand" rows. */
export function browserFromBrands(brands: { brand: string; version: string }[] | null | undefined): string | null {
  if (!brands?.length) return null;
  // Prefer a named browser brand over bare Chromium.
  const named =
    brands.find((b) => /google chrome|microsoft edge|opera|brave|samsung internet/i.test(b.brand)) ??
    brands.find((b) => b.brand && !GREASE.test(b.brand) && !/^chromium$/i.test(b.brand)) ??
    brands.find((b) => b.brand && !GREASE.test(b.brand));
  if (!named) return null;
  const major = named.version.split('.')[0];
  return major ? `${named.brand} ${major}`.slice(0, 64) : named.brand.slice(0, 64);
}

/** `macOS 14.5.0` when both are known; platform alone when version is empty. */
export function osFromPlatform(platform: string | null | undefined, version: string | null | undefined): string | null {
  const name = text(platform);
  if (!name) return null;
  const ver = text(version);
  return ver ? `${name} ${ver}`.slice(0, 64) : name;
}

/** Only the fields Client Hints can set; used to patch a session without wiping UA-derived values. */
export function clientHintsPatch(hints: ClientHintsInput | null | undefined): Partial<SessionContext> {
  const patch: Partial<SessionContext> = {};
  if (!hints) return patch;
  const browser = browserFromBrands(hints.ua_brands);
  if (browser) patch.browser = browser;
  const os = osFromPlatform(hints.ua_platform, hints.ua_platform_version);
  if (os) patch.os = os;
  const model = text(hints.device_model);
  if (model) patch.device_model = model;
  return patch;
}

/** Prefer Client Hints when present; otherwise keep the UA parse. */
export function applyClientHints(
  base: { browser: string | null; os: string | null },
  hints: ClientHintsInput | null | undefined,
): SessionContext {
  return { browser: base.browser, os: base.os, ...clientHintsPatch(hints) };
}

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
 * The IP is used for the lookup and then dropped. Client Hints refine browser/OS and may set device_model.
 */
export function sessionContext(
  ua: string,
  network: NetworkContext | null,
  experience: boolean,
  hints?: ClientHintsInput | null,
): SessionContext {
  const context: SessionContext = applyClientHints(parseUserAgent(ua), hints);
  if (!network) return context;
  context.country = network.country;
  if (experience) {
    context.city = network.city;
    context.network_org = network.network_org;
  }
  return context;
}
