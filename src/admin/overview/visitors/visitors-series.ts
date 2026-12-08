import type { PeriodDays } from './visitors-ranges';
import { dayWindow } from '../../insights/insights-helpers';
import { localDayStart } from './visitors-ranges';

type SessionRow = { started_at: string; visitor_id: string };
type EventRow = { event_name: string; occurred_at: string; page_path: string };

export function dailyVisits(sessions: SessionRow[], days: PeriodDays, end = new Date()): number[] {
  const { from } = dayWindow(days, end);
  const buckets = Array.from({ length: days }, () => 0);
  const startMs = from.getTime();
  for (const s of sessions) {
    const t = Date.parse(s.started_at);
    if (Number.isNaN(t) || t < startMs) continue;
    // round: a daylight-saving day is 23 or 25 hours long.
    const dayIndex = Math.round((localDayStart(new Date(t)).getTime() - startMs) / 86_400_000);
    if (dayIndex >= 0 && dayIndex < days) buckets[dayIndex] += 1;
  }
  return buckets;
}

export function weeklySignups(events: EventRow[], days: PeriodDays, end = new Date()): number[] {
  const { from } = dayWindow(days, end);
  const weeks = Math.max(4, Math.round(days / 7));
  const buckets = Array.from({ length: weeks }, () => 0);
  const spanMs = days * 86_400_000;
  for (const e of events) {
    if (e.event_name !== 'auth_signin_success') continue;
    const t = Date.parse(e.occurred_at);
    if (Number.isNaN(t) || t < from.getTime()) continue;
    const offset = t - from.getTime();
    if (offset < 0 || offset >= spanMs) continue;
    const week = Math.min(weeks - 1, Math.floor(offset / (7 * 86_400_000)));
    buckets[week] += 1;
  }
  return buckets;
}

export function topProjectOpens(
  events: EventRow[],
  slugTitles: Map<string, string>,
  limit = 6,
): { key: string; value: number }[] {
  const counts = new Map<string, number>();
  for (const e of events) {
    if (e.event_name !== 'project_opened') continue;
    const slug = e.page_path.replace(/^\/projects\//, '').split(/[?#]/)[0] ?? '';
    const label = slugTitles.get(slug) ?? (slug || e.page_path);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([key, value]) => ({ key, value }))
    .sort((a, b) => b.value - a.value || a.key.localeCompare(b.key))
    .slice(0, limit);
}