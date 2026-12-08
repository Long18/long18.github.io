import { insightsText } from './insights-text';

export type InsightsTab = 'traffic' | 'journeys' | 'health' | 'funnel' | 'retention' | 'live' | 'journey';

export type RankRow = { key: string; value: number };

const INSIGHTS_TABS: InsightsTab[] = ['traffic', 'journeys', 'health', 'funnel', 'retention', 'live', 'journey'];

export function parseInsightsTab(raw: string | null): InsightsTab {
  return (INSIGHTS_TABS as readonly string[]).includes(raw ?? '') ? (raw as InsightsTab) : 'traffic';
}


export type InsightsRange = '7d' | '30d' | '90d';

export const INSIGHTS_RANGES: InsightsRange[] = ['7d', '30d', '90d'];

const RANGE_DAYS: Record<InsightsRange, number> = { '7d': 7, '30d': 30, '90d': 90 };

export function parseInsightsRange(raw: string | null): InsightsRange {
  return (INSIGHTS_RANGES as readonly string[]).includes(raw ?? '') ? (raw as InsightsRange) : '30d';
}

/** Local days, one rule for Insights and the Overview: the window starts at local midnight and ends now. */
export function dayWindow(days: number, now = new Date()): { from: Date; to: Date } {
  const from = new Date(now);
  from.setHours(0, 0, 0, 0);
  from.setDate(from.getDate() - (days - 1));
  return { from, to: now };
}

/** The same length just before, ending at the same time of day, so a part day meets a part day. */
export function previousDayWindow(days: number, now = new Date()): { from: Date; to: Date } {
  const { from } = dayWindow(days, now);
  const to = new Date(now);
  from.setDate(from.getDate() - days);
  to.setDate(to.getDate() - days);
  return { from, to };
}

export function insightsRangeDates(range: InsightsRange, now = new Date()): { from: Date; to: Date } {
  return dayWindow(RANGE_DAYS[range], now);
}

export function previousRangeDates(range: InsightsRange, now = new Date()): { from: Date; to: Date } {
  return previousDayWindow(RANGE_DAYS[range], now);
}

export function rangeDays(range: InsightsRange): number {
  return RANGE_DAYS[range];
}

export function rankBarWidth(value: number, max: number): string {
  if (max <= 0 || value <= 0) return '0%';
  return `${Math.round((value / max) * 100)}%`;
}

export function topCampaignKey(rows: RankRow[]): string | null {
  if (rows.length === 0) return null;
  const top = rows.find((row) => row.key !== 'none');
  return top?.key ?? rows[0]?.key ?? null;
}

export function parseRankRows(raw: unknown): RankRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as { key?: unknown; value?: unknown };
      const key = typeof row.key === 'string' ? row.key : '';
      const value = typeof row.value === 'number' ? row.value : Number(row.value);
      if (!key || !Number.isFinite(value)) return null;
      return { key, value };
    })
    .filter((row): row is RankRow => row !== null);
}

export function parseStringList(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((item): item is string => typeof item === 'string');
}

export function formatMetricValue(n: number): string {
  return n.toLocaleString('en-US');
}
/** Minutes and seconds, as the Traffic stat prints a session's length. */
export function formatDuration(totalSeconds: number): string {
  const seconds = Math.max(0, Math.round(totalSeconds));
  return insightsText.duration(Math.floor(seconds / 60), seconds % 60);
}
