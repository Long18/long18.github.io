import { formatMetricValue, parseRankRows, type RankRow } from '../insights-helpers';

export type HealthHour = {
  start: string;
  current: number;
  previous: number;
};

export type HealthPayload = {
  hours: HealthHour[];
  totalCurrent: number;
  totalPrevious: number;
  topEvents: RankRow[];
  allowlistCount: number;
  silent: string[];
};

export function parseHealthPayload(raw: unknown): HealthPayload | null {
  if (!raw || typeof raw !== 'object') return null;
  const row = raw as Record<string, unknown>;
  const hoursRaw = Array.isArray(row.hours) ? row.hours : [];
  const hours: HealthHour[] = hoursRaw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const h = item as Record<string, unknown>;
      return {
        start: typeof h.start === 'string' ? h.start : '',
        current: typeof h.current === 'number' ? h.current : Number(h.current) || 0,
        previous: typeof h.previous === 'number' ? h.previous : Number(h.previous) || 0,
      };
    })
    .filter((h): h is HealthHour => h !== null);
  if (hours.length !== 24) return null;
  const totalCurrent = typeof row.total_current === 'number' ? row.total_current : Number(row.total_current) || 0;
  const totalPrevious =
    typeof row.total_previous === 'number' ? row.total_previous : Number(row.total_previous) || 0;
  const allowlistCount =
    typeof row.allowlist_count === 'number' ? row.allowlist_count : Number(row.allowlist_count) || 0;
  const silent = Array.isArray(row.silent)
    ? row.silent.filter((name): name is string => typeof name === 'string')
    : [];
  return {
    hours,
    totalCurrent,
    totalPrevious,
    topEvents: parseRankRows(row.top_events),
    allowlistCount,
    silent,
  };
}

export function namesSentFromAllowlist(allowlistCount: number, silent: string[]): number {
  return Math.max(0, allowlistCount - silent.length);
}

export function healthTrendPercent(current: number, previous: number): { text: string; direction: 'up' | 'down' | 'flat' } {
  if (previous <= 0) {
    return current > 0 ? { text: '+100%', direction: 'up' } : { text: '0%', direction: 'flat' };
  }
  const pct = Math.round(((current - previous) / previous) * 100);
  if (pct === 0) return { text: '0%', direction: 'flat' };
  const sign = pct > 0 ? '+' : '';
  return { text: `${sign}${pct}%`, direction: pct > 0 ? 'up' : 'down' };
}

export function hourBarGeometry(
  counts: number[],
  width = 600,
  height = 220,
): Array<{ x: number; y: number; w: number; h: number }> {
  const max = Math.max(...counts, 1);
  const barW = width / counts.length;
  const gap = 2;
  return counts.map((value, index) => {
    const barH = (value / max) * (height - 20);
    return {
      x: index * barW + gap / 2,
      y: height - barH,
      w: Math.max(0, barW - gap),
      h: barH,
    };
  });
}

export function formatHealthTotal(n: number, eventsWord: string): string {
  return `${formatMetricValue(n)} ${eventsWord}`;
}
/** Local hour (0-23) of an hour bucket's ISO start, or null when the start is not a date. */
export function hourOfStart(start: string): number | null {
  const date = new Date(start);
  return Number.isNaN(date.getTime()) ? null : date.getHours();
}
