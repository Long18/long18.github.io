import { BLOCKED_PROPERTY_KEYS } from './track-constants';

export function sanitizeEventProperties(
  input?: Record<string, unknown>,
  depth = 0,
): Record<string, unknown> | undefined {
  if (!input || depth > 2) return undefined;

  const out: Record<string, unknown> = {};
  for (const [rawKey, rawValue] of Object.entries(input)) {
    const key = rawKey.trim();
    if (!key || BLOCKED_PROPERTY_KEYS.has(key.toLowerCase())) continue;
    if (rawValue === null || rawValue === undefined) continue;

    if (typeof rawValue === 'string') {
      out[key] = rawValue.slice(0, 255);
      continue;
    }
    if (typeof rawValue === 'number' || typeof rawValue === 'boolean') {
      out[key] = rawValue;
      continue;
    }
    if (Array.isArray(rawValue)) {
      out[key] = rawValue
        .filter((v) => ['string', 'number', 'boolean'].includes(typeof v))
        .slice(0, 20);
      continue;
    }
    if (typeof rawValue === 'object') {
      const nested = sanitizeEventProperties(
        rawValue as Record<string, unknown>,
        depth + 1,
      );
      if (nested && Object.keys(nested).length > 0) {
        out[key] = nested;
      }
    }
  }
  return Object.keys(out).length > 0 ? out : undefined;
}