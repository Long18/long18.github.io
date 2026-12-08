import type { RankRow } from '../insights-helpers';
import { trendPercent, type TrendTone } from './trend-percent';

/** A change against the previous window; `good` is null when nothing moved. */
export type Delta = { text: string; tone: TrendTone; good: boolean | null };

export function deltaOf(current: number, previous: number, lowerIsBetter = false): Delta {
  const trend = trendPercent(current, previous);
  const good = trend.tone === 'flat' ? null : (trend.tone === 'up') !== lowerIsBetter;
  return { ...trend, good };
}

/** A rate's change in percentage points (40% to 44% is +4.0 pts, not +10%). */
export function deltaPoints(
  current: number,
  previous: number,
  lowerIsBetter: boolean,
  unit: (value: string) => string,
): Delta {
  const diff = Math.round((current - previous) * 10) / 10;
  if (diff === 0) return { text: unit('0.0'), tone: 'flat', good: null };
  const tone = diff > 0 ? 'up' : 'down';
  return { text: unit(`${diff > 0 ? '+' : ''}${diff.toFixed(1)}`), tone, good: (tone === 'up') !== lowerIsBetter };
}

/** Whole-number share of a total, as the rank lists and share bar print it. */
export function sharePercent(value: number, total: number): string {
  if (total <= 0 || value <= 0) return '0%';
  return `${Math.round((value / total) * 100)}%`;
}

export function sumValues(rows: { value: number }[]): number {
  return rows.reduce((sum, row) => sum + row.value, 0);
}

/** Four tones keep the split readable on paper; smaller rows fold into the last one. */
const MAX_SEGMENTS = 4;

export function foldRows(rows: RankRow[], otherLabel: string): RankRow[] {
  if (rows.length <= MAX_SEGMENTS) return rows;
  const head = rows.slice(0, MAX_SEGMENTS - 1);
  return [...head, { key: otherLabel, value: sumValues(rows.slice(MAX_SEGMENTS - 1)) }];
}
