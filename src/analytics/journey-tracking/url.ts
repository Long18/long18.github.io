/** Strips query strings and hashes from internal paths; keeps external URLs intact. */
export function sanitizeTrackingPath(href: string, origin: string): string {
  try {
    const url = new URL(href)
    if (url.origin === origin) {
      return url.pathname
    }
    return href
  } catch {
    return href
  }
}

/** Keeps referrer origin only; drops path/query. */
export function sanitizeTrackingReferrer(referrer: string): string | null {
  if (!referrer) return null
  try {
    const url = new URL(referrer)
    return url.origin
  } catch {
    return null
  }
}