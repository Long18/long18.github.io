import { describe, expect, it } from 'vitest';

import {
  activeDays,
  busiestDay,
  dailyBounceRate,
  parseTrafficDaily,
} from '../../src/admin/insights/traffic/traffic-daily-logic';

const raw = {
  time_zone: 'Asia/Ho_Chi_Minh',
  days: [
    { day: '2026-12-01', sessions: 0, visitors: 0, bounces: 0, avg_duration_sec: null },
    { day: '2026-12-02', sessions: 4, visitors: 3, bounces: 1, avg_duration_sec: 90 },
    { day: '2026-12-03', sessions: 2, visitors: 2, bounces: 2, avg_duration_sec: null },
  ],
  located: 5,
  by_country: [{ key: 'Vietnam', value: 4 }],
  by_city: null,
};

describe('parseTrafficDaily', () => {
  it('reads the snake_case payload and fills missing lists', () => {
    const data = parseTrafficDaily(raw);
    expect(data?.days[1]).toEqual({ day: '2026-12-02', sessions: 4, visitors: 3, bounces: 1, avgDurationSec: 90 });
    expect(data?.byCity).toEqual([]);
    expect(data?.byCountry[0].key).toBe('Vietnam');
    expect(data?.located).toBe(5);
  });

  it('gives nothing for a payload that is not an object', () => {
    expect(parseTrafficDaily(null)).toBeNull();
  });
});

describe('daily helpers', () => {
  const days = parseTrafficDaily(raw)?.days ?? [];

  it('counts the days that had a visit', () => {
    expect(activeDays(days)).toBe(2);
  });

  it('finds the busiest day, and none in an empty range', () => {
    expect(busiestDay(days)?.day).toBe('2026-12-02');
    expect(busiestDay(days.slice(0, 1))).toBeNull();
  });

  it('works out bounce rate per day and leaves days without visits empty', () => {
    expect(dailyBounceRate(days)).toEqual([null, 25, 100]);
  });
});
