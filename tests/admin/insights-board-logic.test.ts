import { describe, expect, it } from 'vitest';

import { deltaOf, deltaPoints, foldRows, sharePercent } from '../../src/admin/insights/board/board-logic';
import { insightsRangeDates, previousRangeDates } from '../../src/admin/insights/insights-helpers';

describe('deltaOf', () => {
  it('marks a rise as good by default', () => {
    expect(deltaOf(120, 100)).toEqual({ text: '+20%', tone: 'up', good: true });
  });

  it('marks a rise as bad when lower is better', () => {
    expect(deltaOf(60, 50, true)).toEqual({ text: '+20%', tone: 'up', good: false });
  });

  it('marks a fall as good when lower is better', () => {
    expect(deltaOf(40, 50, true).good).toBe(true);
  });

  it('leaves no verdict when nothing moved', () => {
    expect(deltaOf(0, 0).good).toBeNull();
  });
});

describe('deltaPoints', () => {
  const pts = (v: string) => `${v} pts`;
  it('reads a rate change in points', () => {
    expect(deltaPoints(44, 40, true, pts)).toEqual({ text: '+4.0 pts', tone: 'up', good: false });
  });

  it('leaves no verdict when the rate held', () => {
    expect(deltaPoints(40.02, 40, true, pts).good).toBeNull();
  });
});

describe('sharePercent', () => {
  it('rounds to a whole percent', () => {
    expect(sharePercent(1, 3)).toBe('33%');
  });

  it('reads zero when the total is empty', () => {
    expect(sharePercent(0, 0)).toBe('0%');
  });
});

describe('foldRows', () => {
  it('keeps four rows or fewer as they are', () => {
    const rows = [
      { key: 'a', value: 3 },
      { key: 'b', value: 1 },
    ];
    expect(foldRows(rows, 'Other')).toBe(rows);
  });

  it('folds the tail into one last row', () => {
    const rows = ['a', 'b', 'c', 'd', 'e'].map((key, i) => ({ key, value: 5 - i }));
    expect(foldRows(rows, 'Other')).toEqual([
      { key: 'a', value: 5 },
      { key: 'b', value: 4 },
      { key: 'c', value: 3 },
      { key: 'Other', value: 3 },
    ]);
  });
});

describe('previousRangeDates', () => {
  it('starts at local midnight and ends now', () => {
    const now = new Date(2026, 11, 8, 15, 0);
    expect(insightsRangeDates('7d', now)).toEqual({ from: new Date(2026, 11, 2), to: now });
  });

  it('is as long as the range and ends at the same time of day, a period earlier', () => {
    const now = new Date(2026, 11, 8, 15, 0);
    expect(previousRangeDates('7d', now)).toEqual({
      from: new Date(2026, 10, 25),
      to: new Date(2026, 11, 1, 15, 0),
    });
  });
});
