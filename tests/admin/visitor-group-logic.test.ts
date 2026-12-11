import { describe, expect, it } from 'vitest';

import type { LiveLogEvent } from '../../src/admin/insights/enhanced-types';
import type { JourneySessionRow } from '../../src/admin/insights/journeys/journeys-logic';
import { groupEventsByVisitor, groupSessionsByVisitor } from '../../src/admin/insights/journeys/visitor-group-logic';

const session = (over: Partial<JourneySessionRow>): JourneySessionRow => ({
  id: 's',
  visitor_id: 'v',
  user_id: null,
  ignored: false,
  started_at: '2026-12-08T10:00:00Z',
  landing_path: '/',
  device_type: 'desktop',
  source: 'direct',
  campaign: 'none',
  events: 1,
  visitorName: 'Anonymous visitor',
  visitorEmail: null,
  avatarUrl: null,
  pages: 1,
  path: { pages: ['/'], more: 0 },
  visited: ['/'],
  country: null,
  city: null,
  ...over,
});

describe('groupSessionsByVisitor', () => {
  it('folds every session of one visitor into one row, newest visitor first', () => {
    const groups = groupSessionsByVisitor([
      session({ id: 's3', visitor_id: 'a', events: 2, source: 'github' }),
      session({ id: 's2', visitor_id: 'b' }),
      session({ id: 's1', visitor_id: 'a', events: 5, source: 'direct' }),
    ]);
    expect(groups.map((g) => g.id)).toEqual(['a', 'b']);
    expect(groups[0].sessions.map((s) => s.id)).toEqual(['s3', 's1']);
    expect(groups[0].events).toBe(7);
    expect(groups[0].sources).toEqual(['github', 'direct']);
  });

  it('joins the anonymous sessions of a browser to the account it later signed in with', () => {
    const groups = groupSessionsByVisitor([
      session({ id: 's2', visitor_id: 'phone', user_id: 'u1', visitorName: 'Ana' }),
      session({ id: 's1', visitor_id: 'phone' }),
      session({ id: 's0', visitor_id: 'laptop', user_id: 'u1', visitorName: 'Ana' }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].id).toBe('u1');
    expect(groups[0].sessions.map((s) => s.id)).toEqual(['s2', 's1', 's0']);
  });

  it('names the row after a signed-in session even when the newest one was anonymous', () => {
    const [group] = groupSessionsByVisitor([
      session({ id: 's2', visitor_id: 'v' }),
      session({ id: 's1', visitor_id: 'v', user_id: 'u1', visitorName: 'Ana' }),
    ]);
    expect(group.who.visitorName).toBe('Ana');
    expect(group.latest.id).toBe('s2');
  });
});

const event = (over: Partial<LiveLogEvent>): LiveLogEvent => ({
  id: 'e',
  sessionId: 's',
  visitorId: 'v',
  userId: null,
  eventName: 'page_view',
  pagePath: '/',
  properties: {},
  occurredAt: '2026-12-08T10:00:00Z',
  sessionStartedAt: '2026-12-08T09:59:00Z',
  sessionLandingPath: '/',
  sessionDeviceType: 'desktop',
  sessionLocale: 'en',
  attributionSource: null,
  attributionMedium: null,
  attributionCampaign: null,
  ...over,
});

describe('groupEventsByVisitor', () => {
  it('folds the log into visitors, each split into sessions, in the order the log came', () => {
    const groups = groupEventsByVisitor([
      event({ id: 'e4', visitorId: 'a', sessionId: 'a2' }),
      event({ id: 'e3', visitorId: 'b', sessionId: 'b1' }),
      event({ id: 'e2', visitorId: 'a', sessionId: 'a1' }),
      event({ id: 'e1', visitorId: 'a', sessionId: 'a2' }),
    ]);
    expect(groups.map((g) => g.id)).toEqual(['a', 'b']);
    expect(groups[0].latest.id).toBe('e4');
    expect(groups[0].events).toBe(3);
    expect(groups[0].sessions.map((s) => [s.id, s.events.map((e) => e.id)])).toEqual([
      ['a2', ['e4', 'e1']],
      ['a1', ['e2']],
    ]);
  });

  it('keeps events before sign-in with the signed-in visitor', () => {
    const groups = groupEventsByVisitor([
      event({ id: 'e2', visitorId: 'v', userId: 'u1' }),
      event({ id: 'e1', visitorId: 'v' }),
    ]);
    expect(groups).toHaveLength(1);
    expect(groups[0].userId).toBe('u1');
  });
});
