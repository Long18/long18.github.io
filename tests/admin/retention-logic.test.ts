import { describe, expect, it } from 'vitest';

import type { RetentionPeriod } from '../../src/admin/insights/enhanced-types';
import { retentionCellText, retentionTint } from '../../src/admin/insights/journeys/retention-logic';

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
