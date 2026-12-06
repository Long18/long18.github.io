import { EXPERIENCE_COOKIE_PATTERNS, MARKETING_COOKIE_PATTERNS, isNecessaryCookie } from './constants'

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