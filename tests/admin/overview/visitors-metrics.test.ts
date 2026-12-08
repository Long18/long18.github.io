import { describe, expect, it } from 'vitest';

import { buildMetricCards } from '../../../src/admin/overview/visitors/visitors-metrics';

const labels = { visitors: 'V', projectsOpened: 'P', signedIn: 'S', xpAwarded: 'X' };
const now = new Date('2026-12-08T12:00:00Z');

describe('buildMetricCards', () => {
  it('counts the chosen period against the same length before it', () => {
    const cards = buildMetricCards({
      days: 7,
      now,
      labels,
      sessions: [
        { visitor_id: 'a', user_id: 'u1', started_at: '2026-12-07T10:00:00Z' },
        { visitor_id: 'a', user_id: 'u1', started_at: '2026-12-06T10:00:00Z' },
        { visitor_id: 'b', user_id: null, started_at: '2026-12-05T10:00:00Z' },
        { visitor_id: 'c', user_id: 'u2', started_at: '2026-11-28T10:00:00Z' },
      ],
      events: [{ event_name: 'project_opened', occurred_at: '2026-12-07T10:00:00Z' }],
      xpRows: [{ xp: 50, awarded_at: '2026-12-07T10:00:00Z' }],
    });
    expect(cards.map((c) => c.value)).toEqual(['2', '1', '1', '50']);
    expect(cards[0].delta.text).toBe('+100%');
    expect(cards[2].delta).toEqual({ text: '+0%', tone: 'flat', good: null });
    // Each card's trend has one point per day of the period and adds up to the period only.
    expect(cards.map((c) => c.trend.length)).toEqual([7, 7, 7, 7]);
    expect(cards.map((c) => c.trend.reduce((a, b) => a + b, 0))).toEqual([3, 1, 2, 50]);
  });

  it('counts signed-in visitors from sessions, not from profiles', () => {
    const cards = buildMetricCards({
      days: 7,
      now,
      labels,
      sessions: [{ visitor_id: 'a', user_id: 'u1', started_at: '2026-11-20T10:00:00Z' }],
      events: [],
      xpRows: [],
    });
    expect(cards[2].value).toBe('0');
  });
});
