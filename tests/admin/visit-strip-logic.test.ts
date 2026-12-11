import { describe, expect, it } from 'vitest';

import { isLiveNow, visitStrip } from '../../src/admin/insights/journeys/visit-strip-logic';

const DAY = 86_400_000;
const now = Date.parse('2026-12-11T12:00:00Z');
const at = (msAgo: number) => new Date(now - msAgo).toISOString();

describe('visitStrip', () => {
  it('places each visit along the window, oldest left, today at the right edge', () => {
    const { dots } = visitStrip(
      [
        { id: 'a', at: at(15 * DAY), events: 4 },
        { id: 'b', at: at(0), events: 4 },
      ],
      now,
      30 * DAY,
    );
    expect(dots.map((d) => [d.id, d.left])).toEqual([
      ['a', 50],
      ['b', 100],
    ]);
  });

  it('counts visits older than the window instead of drawing them', () => {
    const { dots, earlier } = visitStrip(
      [
        { id: 'a', at: at(40 * DAY), events: 1 },
        { id: 'b', at: at(DAY), events: 1 },
      ],
      now,
      30 * DAY,
    );
    expect(dots.map((d) => d.id)).toEqual(['b']);
    expect(earlier).toBe(1);
  });

  it('grows a dot with its share of the busiest visit and marks the newest', () => {
    const { dots } = visitStrip(
      [
        { id: 'small', at: at(2 * DAY), events: 1 },
        { id: 'big', at: at(DAY), events: 16 },
      ],
      now,
      30 * DAY,
    );
    const size = Object.fromEntries(dots.map((d) => [d.id, d.size]));
    expect(size.big).toBe(12);
    expect(size.small).toBeGreaterThanOrEqual(6);
    expect(size.small).toBeLessThan(size.big);
    expect(dots.find((d) => d.newest)?.id).toBe('big');
  });

  it('draws nothing for no visits', () => {
    expect(visitStrip([], now, DAY)).toEqual({ dots: [], earlier: 0 });
  });
});

describe('isLiveNow', () => {
  it('is true within five minutes of the last event', () => {
    expect(isLiveNow(at(4 * 60_000), now)).toBe(true);
    expect(isLiveNow(at(6 * 60_000), now)).toBe(false);
  });
});
