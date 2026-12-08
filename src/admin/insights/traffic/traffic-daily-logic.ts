import { camelizeKeys } from '../enhanced-format';
import type { RankRow } from '../insights-helpers';

export type TrafficDay = {
  /** Local calendar day, YYYY-MM-DD. */
  day: string;
  sessions: number;
  visitors: number;
  bounces: number;
  avgDurationSec: number | null;
};

export type TrafficDaily = {
  timeZone: string;
  days: TrafficDay[];
  /** Visits whose country is known: the base for the places shares. */
  located: number;
  byCountry: RankRow[];
  byCity: RankRow[];
};

/** `owner_insights_traffic_daily` as the views read it; null when the RPC sent nothing usable. */
export function parseTrafficDaily(raw: unknown): TrafficDaily | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = camelizeKeys<Partial<TrafficDaily>>(raw);
  return {
    timeZone: data.timeZone ?? 'UTC',
    days: Array.isArray(data.days) ? data.days : [],
    located: Number(data.located) || 0,
    byCountry: Array.isArray(data.byCountry) ? data.byCountry : [],
    byCity: Array.isArray(data.byCity) ? data.byCity : [],
  };
}

export function activeDays(days: TrafficDay[]): number {
  return days.filter((d) => d.sessions > 0).length;
}

export function busiestDay(days: TrafficDay[]): TrafficDay | null {
  const best = days.reduce<TrafficDay | null>((top, d) => (d.sessions > (top?.sessions ?? 0) ? d : top), null);
  return best;
}

/** Bounce rate per day; a day without visits has none rather than 0%. */
export function dailyBounceRate(days: TrafficDay[]): (number | null)[] {
  return days.map((d) => (d.sessions > 0 ? (d.bounces / d.sessions) * 100 : null));
}
