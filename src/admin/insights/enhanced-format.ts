/** Display formatters for the enhanced insights views. */
import type { EnhancedTrafficPayload } from './enhanced-types';

/**
 * Format date for display
 */
export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

/**
 * Format relative time (e.g., "2h 30m ago")
 */
export function formatRelativeTime(iso: string): string {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 60_000) return 'just now';
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
    return `${Math.floor(diff / 86_400_000)}d ago`;
  } catch {
    return iso;
  }
}

/** Event name in plain sentence case: `cta_click` reads "Cta click". */
export function getEventDisplayName(eventName: string): string {
  const words = eventName.replace(/_/g, ' ').replace(/\bcta\b/g, 'CTA');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** User state as a plain text badge using the admin `.badge` classes. */
export function getUserStateBadge(userState: 'anonymous' | 'authenticated'): { label: string; className: string } {
  if (userState === 'authenticated') return { label: 'Signed in', className: 'badge badge--soon' };
  return { label: 'Anonymous', className: 'badge' };
}

/**
 * Format metric value with commas
 */
export function formatMetricValue(n: number): string {
  return n.toLocaleString('en-US');
}
/**
 * The enhanced RPCs return snake_case keys; the payload types are camelCase.
 * `properties` holds raw event data, so its keys are kept as sent.
 */
export function camelizeKeys<T>(value: unknown): T {
  if (Array.isArray(value)) return value.map((item) => camelizeKeys(item)) as T;
  if (value === null || typeof value !== 'object') return value as T;
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value)) {
    const camel = key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
    out[camel] = key === 'properties' ? inner : camelizeKeys(inner);
  }
  return out as T;
}

/** The traffic RPC returns null rates for a range with no sessions; the views read them as numbers. */
export function withTrafficDefaults(data: EnhancedTrafficPayload): EnhancedTrafficPayload {
  return { ...data, bounceRate: data.bounceRate ?? 0, avgSessionDurationSec: data.avgSessionDurationSec ?? 0 };
}
