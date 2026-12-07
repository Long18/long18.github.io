export type InsightsTab = 'traffic' | 'journeys' | 'health' | 'funnel' | 'retention' | 'live' | 'journey';

export type BreakdownTab = 'traffic' | 'content' | 'signups' | 'conversion';

export type RankRow = { key: string; value: number };

export type TrafficFilters = {
  from: string;
  to: string;
  source: string;
  campaign: string;
};

const INSIGHTS_TABS: InsightsTab[] = ['traffic', 'journeys', 'health', 'funnel', 'retention', 'live', 'journey'];

export function parseInsightsTab(raw: string | null): InsightsTab {
  return (INSIGHTS_TABS as readonly string[]).includes(raw ?? '') ? (raw as InsightsTab) : 'traffic';
}

export const INSIGHTS_TAB_LABELS: Record<InsightsTab, string> = {
  traffic: '📊 Traffic',
  journeys: '🛤️ Journeys',
  health: '💚 Health',
  funnel: '📉 Funnel',
  retention: '📊 Retention',
  live: '📡 Live Log',
  journey: '🛤️ Journey',
};

export const INSIGHTS_TAB_DESCRIPTIONS: Record<InsightsTab, string> = {
  traffic: 'Overview of sessions, visitors, and traffic sources',
  journeys: 'Individual visitor sessions and timelines',
  health: 'Tracking system health and event coverage',
  funnel: 'Conversion rates between key journey steps',
  retention: 'Cohort retention analysis over time',
  live: 'Real-time event stream',
  journey: 'Visual timeline for a specific visitor',
};

export function formatDateInput(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function defaultTrafficFilters(): TrafficFilters {
  const to = new Date();
  const from = new Date(to);
  from.setDate(from.getDate() - 29);
  return { from: formatDateInput(from), to: formatDateInput(to), source: '', campaign: '' };
}

export function trafficRpcParams(filters: TrafficFilters): {
  p_from: string;
  p_to: string;
  p_source: string | null;
  p_campaign: string | null;
  p_medium: null;
} {
  const fromStart = new Date(`${filters.from}T00:00:00`);
  const toExclusive = new Date(`${filters.to}T00:00:00`);
  toExclusive.setDate(toExclusive.getDate() + 1);
  return {
    p_from: fromStart.toISOString(),
    p_to: toExclusive.toISOString(),
    p_source: filters.source || null,
    p_campaign: filters.campaign || null,
    p_medium: null,
  };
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