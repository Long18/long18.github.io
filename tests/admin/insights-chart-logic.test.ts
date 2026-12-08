import { describe, expect, it } from 'vitest';

import { axisIndexes, chartScale, sparkSegments } from '../../src/admin/insights/board/chart-logic';
import { week1Series } from '../../src/admin/insights/journeys/retention-logic';
import type { RetentionCohort } from '../../src/admin/insights/enhanced-types';

describe('chartScale', () => {
  it('keeps a quiet range readable: one visit tops a scale of 1', () => {
    expect(chartScale(1)).toEqual({ max: 1, ticks: [0, 1] });
  });

  it('rounds small counts up to an even top so the middle line is a whole number', () => {
    expect(chartScale(3)).toEqual({ max: 4, ticks: [0, 2, 4] });
    expect(chartScale(7)).toEqual({ max: 8, ticks: [0, 4, 8] });
  });

  it('rounds larger counts to 1, 2 or 5 times a power of ten', () => {
    expect(chartScale(37)).toEqual({ max: 50, ticks: [0, 25, 50] });
    expect(chartScale(120)).toEqual({ max: 200, ticks: [0, 100, 200] });
  });

  it('draws an empty range on a scale of 1, not 0', () => {
    expect(chartScale(0).max).toBe(1);
  });
});

describe('axisIndexes', () => {
  it('labels every day of a week', () => {
    expect(axisIndexes(7)).toEqual([0, 1, 2, 3, 4, 5, 6]);
  });

  it('labels the first day, the middle and the last of a longer range', () => {
    expect(axisIndexes(30)).toEqual([0, 15, 29]);
  });
});

describe('sparkSegments', () => {
  it('draws one line across the card, highest value at the top', () => {
    expect(sparkSegments([0, 2, 1], 100, 20)).toEqual([['0,20', '50,0', '100,10']]);
  });

  it('breaks the line where a day has no value', () => {
    expect(sparkSegments([1, null, 1, 1], 30, 10)).toEqual([['0,0'], ['20,0', '30,0']]);
  });

  it('draws a flat range on the baseline', () => {
    expect(sparkSegments([0, 0], 10, 10)).toEqual([['0,10', '10,10']]);
  });
});

describe('week1Series', () => {
  const WEEK = 7 * 24 * 3600e3;
  const cohort = (start: string, rate: number): RetentionCohort => ({
    cohortStart: start,
    cohortEnd: start,
    cohortSize: 10,
    periods: [
      { period: 0, periodStart: start, periodEnd: start, retained: 10, rate: 100 },
      {
        period: 1,
        periodStart: new Date(Date.parse(start) + WEEK).toISOString(),
        periodEnd: new Date(Date.parse(start) + 2 * WEEK).toISOString(),
        retained: rate / 10,
        rate,
      },
    ],
  });

  it('gives each cohort its week-1 rate, and none while that week is still running', () => {
    const now = new Date('2026-12-08T00:00:00Z');
    const series = week1Series([cohort('2026-11-10T00:00:00Z', 20), cohort('2026-11-25T00:00:00Z', 50)], now);
    expect(series.map((point) => point.value)).toEqual([20, null]);
    expect(series[0].key).toBe('2026-11-10T00:00:00Z');
  });
});
