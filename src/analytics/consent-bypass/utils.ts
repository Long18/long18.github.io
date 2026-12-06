import type { BypassMethod, BypassFinding } from './constants'
import { NECESSARY_COOKIE_NAMES, NECESSARY_COOKIE_PREFIXES, FIRST_PARTY_TRACKER_KEYS, TRACKER_COOKIE_PATTERNS, TRACKER_HOSTS } from './constants'

export function finding(method: BypassMethod, signal: string, detail: string): BypassFinding {
  return { method, signal, detail }
}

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