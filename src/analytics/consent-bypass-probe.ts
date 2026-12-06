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

export function isNecessaryCookie(name: string): boolean {
  if (NECESSARY_COOKIE_NAMES.has(name)) return true
  return NECESSARY_COOKIE_PREFIXES.some((prefix) => name.startsWith(prefix))
}

export function isTrackerSignal(name: string): boolean {
  const normalized = name.trim()
  if (!normalized || isNecessaryCookie(normalized)) return false

  if (FIRST_PARTY_TRACKER_KEYS.some((key) => normalized === key || normalized.startsWith(`${key}=`))) {
    return true
  }

  const cookieName = normalized.split('=')[0]?.trim() ?? normalized
  if (TRACKER_COOKIE_PATTERNS.some((pattern) => pattern.test(cookieName))) return true

  const haystack = normalized.toLowerCase()
  return TRACKER_HOSTS.some((host) => haystack.includes(host))
}

function finding(method: BypassMethod, signal: string, detail: string): BypassFinding {
  return { method, signal, detail }
}

/**
 * Compare observations taken with no choice, after Reject, and after cookies
 * were deleted. Necessary cookies (auth, the consent record, locale) are ignored.
 */
export function detectConsentBypass(
  signals: readonly ProbeSignal[],
  options?: { globalPrivacyControl?: boolean },
): BypassFinding[] {
  const findings: BypassFinding[] = []
  const seenCookieValues = new Map<string, string>()

  for (const signal of signals) {
    if (signal.kind !== 'cookie' || signal.phase === 'after_clear' || !signal.value) continue
    if (!isTrackerSignal(signal.name)) continue
    seenCookieValues.set(signal.name, signal.value)
  }

  for (const signal of signals) {
    if (!isTrackerSignal(signal.name)) continue

    if (signal.phase === 'before_choice') {
      findings.push(finding(
        'implicit_consent',
        signal.name,
        `${signal.kind} "${signal.name}" appeared before any consent choice`,
      ))
    }

    if (signal.phase === 'after_reject') {
      findings.push(finding(
        'ignored_choice',
        signal.name,
        `${signal.kind} "${signal.name}" was still present after reject`,
      ))
    }

    if (
      options?.globalPrivacyControl &&
      (signal.phase === 'before_choice' || signal.phase === 'after_reject')
    ) {
      findings.push(finding(
        'gpc_ignored',
        signal.name,
        `${signal.kind} "${signal.name}" continued while Global Privacy Control was on`,
      ))
    }

    if (signal.phase === 'after_clear' && signal.kind === 'cookie') {
      const previous = seenCookieValues.get(signal.name)
      const sameIdentifier = previous !== undefined && signal.value !== undefined && previous === signal.value
      findings.push(finding(
        'cookie_respawn',
        signal.name,
        sameIdentifier
          ? `cookie "${signal.name}" returned with the same value after deletion`
          : `cookie "${signal.name}" was recreated after deletion`,
      ))
    }
  }

  return findings
}

export interface SourceFile {
  path: string
  source: string
}

/** Flags tracker hosts in files that never consult the consent gate. */
export function findHardcodedTrackers(files: readonly SourceFile[]): BypassFinding[] {
  const findings: BypassFinding[] = []

  for (const file of files) {
    if (file.path.endsWith('consent-bypass-probe.ts')) continue
    const gated = CONSENT_GATE_MARKERS.some((marker) => file.source.includes(marker))
    if (gated) continue

    const lines = file.source.split('\n')
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index]?.toLowerCase() ?? ''
      for (const host of TRACKER_HOSTS) {
        if (!line.includes(host)) continue
        findings.push(finding(
          'hardcoded_tracker',
          host,
          `${file.path}:${index + 1} references ${host} outside the consent gate`,
        ))
      }
    }
  }

  return findings
}

export function trackerCookieNamesToClear(
  cookieHeader: string,
  choices: { experience: boolean; marketing: boolean },
): string[] {
  const patterns = [
    ...(choices.experience ? [] : EXPERIENCE_COOKIE_PATTERNS),
    ...(choices.marketing ? [] : MARKETING_COOKIE_PATTERNS),
  ]
  if (patterns.length === 0) return []

  const names = cookieHeader
    .split(';')
    .map((part) => part.trim().split('=')[0]?.trim() ?? '')
    .filter(Boolean)

  return names.filter((name) => !isNecessaryCookie(name) && patterns.some((pattern) => pattern.test(name)))
}

/** Drops ad and analytics cookies that belong to a category the user just rejected. */
export function clearRejectedTrackerCookies(choices: { experience: boolean; marketing: boolean }): void {
  if (typeof document === 'undefined') return

  for (const name of trackerCookieNamesToClear(document.cookie, choices)) {
    document.cookie = `${name}=; Path=/; Expires=Thu, 01 Jan 1970 00:00:00 GMT; Max-Age=0; SameSite=Lax`
  }
}