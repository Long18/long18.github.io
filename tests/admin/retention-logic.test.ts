import { describe, expect, it } from 'vitest';

import type { RetentionCohort, RetentionPeriod } from '../../src/admin/insights/enhanced-types';
import { retentionCellText, retentionSummary, retentionTint } from '../../src/admin/insights/journeys/retention-logic';

const period = (n: number, start: string, rate: number): RetentionPeriod => ({
  period: n,
  periodStart: start,
  periodEnd: start,
  retained: 0,
  rate,
});

describe('retentionCellText', () => {
  const now = new Date('2026-12-07T12:00:00Z');

  it('leaves a period that starts after now empty instead of 0%', () => {
    expect(retentionCellText(period(3, '2026-12-14T00:00:00Z', 0), now)).toBeNull();
  });

  it('shows a past period with no returning visitors as 0.0%', () => {
    expect(retentionCellText(period(2, '2026-11-30T00:00:00Z', 0), now)).toBe('0.0%');
  });

  it('shows the cohort week as 100%', () => {
    expect(retentionCellText(period(0, '2026-11-01T00:00:00Z', 100), now)).toBe('100%');
  });

  it('shows the period in progress with its rate', () => {
    expect(retentionCellText(period(1, '2026-12-07T00:00:00Z', 12.345), now)).toBe('12.3%');
  });
});

describe('retentionTint', () => {
  it('scales the accent share with the rate and stays 0% without data', () => {
    expect(retentionTint(0, 50)).toBe('0%');
    expect(retentionTint(50, 50)).toBe('60%');
    expect(retentionTint(25, 50)).toBe('30%');
    expect(retentionTint(10, 0)).toBe('0%');
  });
});

describe('retentionSummary', () => {
  const WEEK = 7 * 24 * 3600e3;
  const cohort = (start: string, size: number, week1Start: string, retained: number): RetentionCohort => ({
    cohortStart: start,
    cohortEnd: start,
    cohortSize: size,
    periods: [
      { period: 0, periodStart: start, periodEnd: week1Start, retained: size, rate: 100 },
      {
        period: 1,
        periodStart: week1Start,
        periodEnd: new Date(Date.parse(week1Start) + WEEK).toISOString(),
        retained,
        rate: (retained / size) * 100,
      },
    ],
  });

  it('weights week 1 by cohort size and skips weeks that have not ended', () => {
    const now = new Date('2026-12-08T00:00:00Z');
    const summary = retentionSummary(
      [
        cohort('2026-11-10T00:00:00Z', 10, '2026-11-17T00:00:00Z', 2),
        cohort('2026-11-17T00:00:00Z', 30, '2026-11-24T00:00:00Z', 3),
        // Week 1 is one day old: counting it now would pull the share down.
        cohort('2026-11-24T00:00:00Z', 40, '2026-12-07T00:00:00Z', 1),
        cohort('2026-12-01T00:00:00Z', 50, '2026-12-08T12:00:00Z', 0),
      ],
      now,
    );
    expect(summary).toEqual({ cohorts: 4, visitors: 130, week1: 12.5 });
  });

  it('has no week 1 share before any week 1 ends', () => {
    expect(retentionSummary([], new Date()).week1).toBeNull();
  });
});
