import type { RetentionCohort, RetentionPeriod } from '../enhanced-types';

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

/** Head numbers: cohorts, their visitors, and the share back in week 1 among cohorts whose week 1 has ended. */
export function retentionSummary(
  cohorts: RetentionCohort[],
  now: Date,
): { cohorts: number; visitors: number; week1: number | null } {
  let base = 0;
  let back = 0;
  for (const cohort of cohorts) {
    const week1 = cohort.periods.find((p) => p.period === 1);
    // A week 1 still under way has not had its full week to bring people back.
    if (!week1 || new Date(week1.periodEnd).getTime() > now.getTime()) continue;
    base += cohort.cohortSize;
    back += week1.retained;
  }
  return {
    cohorts: cohorts.length,
    visitors: cohorts.reduce((sum, c) => sum + c.cohortSize, 0),
    week1: base > 0 ? (back / base) * 100 : null,
  };
}

/** Week-1 return per cohort, oldest first; a cohort whose week 1 is still running has no value yet. */
export function week1Series(cohorts: RetentionCohort[], now: Date): { key: string; value: number | null }[] {
  return cohorts.map((cohort) => {
    const week1 = cohort.periods.find((p) => p.period === 1);
    const ended = week1 && new Date(week1.periodEnd).getTime() <= now.getTime();
    return { key: cohort.cohortStart, value: ended ? week1.rate : null };
  });
}
