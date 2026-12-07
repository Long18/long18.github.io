import type { RetentionPeriod } from '../enhanced-types';

/** Highest accent share a cell gets, so the ink stays readable on the tint. */
const MAX_TINT = 60;

/** Cell text, or null for a period that has not started yet (nothing to measure). */
export function retentionCellText(period: RetentionPeriod, now: Date): string | null {
  if (new Date(period.periodStart).getTime() > now.getTime()) return null;
  if (period.period === 0) return '100%';
  return `${period.rate.toFixed(1)}%`;
}

/** Accent share for `color-mix`, relative to the best rate in the table. */
export function retentionTint(rate: number, maxRate: number): string {
  if (maxRate <= 0 || rate <= 0) return '0%';
  return `${Math.round((Math.min(rate, maxRate) / maxRate) * MAX_TINT)}%`;
}

/** Cohort start as a short calendar date, e.g. "Nov 8". */
export function formatCohortDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
