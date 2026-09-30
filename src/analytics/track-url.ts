const KEEP_PARAMS = new Set([
  'ref',
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
  'gclid',
  'fbclid',
]);

export function sanitizeTrackingPath(href: string, origin?: string): string {
  let url: URL;
  try {
    url = new URL(href, origin ?? 'http://localhost');
  } catch {
    return '/';
  }
  const kept = new URLSearchParams();
  for (const [key, value] of url.searchParams.entries()) {
    if (KEEP_PARAMS.has(key.toLowerCase())) {
      kept.set(key, value);
    }
  }
  const query = kept.toString();
  return query ? `${url.pathname}?${query}` : url.pathname;
}

export function referrerHostOnly(referrer: string | null | undefined): string | null {
  if (!referrer) return null;
  try {
    return new URL(referrer).host;
  } catch {
    return null;
  }
}