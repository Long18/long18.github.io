/**
 * Detects tracking that ignores a consent choice.
 *
 * Mirrors the checks in CookieBlock (method7 implicit consent, method8 ignored
 * choices), consentdiff / consentprobe (signals before a choice vs after reject),
 * and trackmeasure (cookie respawn, Global Privacy Control).
 * Auth and preference storage is strictly necessary and never reported.
 */

export type BypassMethod =
  | 'implicit_consent'
  | 'ignored_choice'
  | 'cookie_respawn'
  | 'gpc_ignored'
  | 'hardcoded_tracker'

export interface BypassFinding {
  method: BypassMethod
  signal: string
  detail: string
}

export type ProbePhase = 'before_choice' | 'after_reject' | 'after_clear'

export interface ProbeSignal {
  phase: ProbePhase
  kind: 'cookie' | 'request' | 'script'
  /** Cookie name, request URL, or script URL. */
  name: string
  /** Cookie value. Used to tell a respawned identifier from a new one. */
  value?: string
}

/** Advertising and analytics hosts that must not load outside the consent gate. */
export const TRACKER_HOSTS = [
  'google-analytics.com',
  'googletagmanager.com',
  'googleadservices.com',
  'googlesyndication.com',
  'doubleclick.net',
  'connect.facebook.net',
  'hotjar.com',
  'clarity.ms',
  'mixpanel.com',
  'amplitude.com',
  'segment.io',
  'segment.com',
  'posthog.com',
  'bat.bing.com',
  'ads.linkedin.com',
  'analytics.tiktok.com',
  'va.vercel-scripts.com',
  'vitals.vercel-insights.com',
  'sentry.io',
] as const

/** First-party identifiers Portfolio writes only after experience or marketing consent. */
export const FIRST_PARTY_TRACKER_KEYS = [
  'portfolio.journey.anonymous-id',
  'portfolio.journey.session-id',
  'portfolio_first_touch_attribution',
  'portfolio_last_touch_attribution',
] as const

const NECESSARY_COOKIE_PREFIXES = ['sb-', 'portfolio.consent']
const NECESSARY_COOKIE_NAMES = new Set([
  'i18nextLng',
  'refine-ui-theme-variant',
  'portfolio:local-settings:v1',
])

const TRACKER_COOKIE_PATTERNS = [
  /^_ga/,
  /^_gid$/,
  /^_gat/,
  /^_gcl/,
  /^_fbp$/,
  /^_fbc$/,
  /^_hj/,
  /^AMP_/,
  /^ajs_/,
  /^mp_/,
  /^ph_/,
  /^__utm/,
  /^_clck$/,
  /^_clsk$/,
  /^CLID$/,
  /^MUID$/,
]

const EXPERIENCE_COOKIE_PATTERNS = [/^_ga/, /^_gid$/, /^_gat/, /^_hj/, /^AMP_/, /^ph_/, /^mp_/]
const MARKETING_COOKIE_PATTERNS = [/^_gcl/, /^_fbp$/, /^_fbc$/, /^_clck$/, /^_clsk$/, /^CLID$/, /^MUID$/, /^ajs_/]

export const CONSENT_GATE_MARKERS = [
  'isExperienceConsentGiven',
  'isAnalyticsConsentGiven',
  'isMarketingConsentGiven',
  'isExperienceAllowed',
  'isMarketingAllowed',
] as const

export interface SourceFile {
  path: string
  source: string
}

export function isNecessaryCookie(name: string): boolean {
  if (NECESSARY_COOKIE_NAMES.has(name)) return true
  return NECESSARY_COOKIE_PREFIXES.some((prefix) => name.startsWith(prefix))
}

export {
  NECESSARY_COOKIE_PREFIXES,
  NECESSARY_COOKIE_NAMES,
  TRACKER_COOKIE_PATTERNS,
  EXPERIENCE_COOKIE_PATTERNS,
  MARKETING_COOKIE_PATTERNS,
}