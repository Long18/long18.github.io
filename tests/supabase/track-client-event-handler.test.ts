import { describe, expect, it, vi } from 'vitest';

import {
  ALLOWED_TRACKING_EVENT_NAMES,
  handleTrackClientEvent,
  RATE_LIMIT_PER_IP,
  RATE_LIMIT_PER_SESSION,
  type TrackClientEventDeps,
} from '../../supabase/functions/track-client-event/handler';

const SESSION_ID = '11111111-1111-4111-8111-111111111111';

function hash(value: string, salt: string): string {
  return `digest:${salt}:${value}`;
}

function deps(overrides: Partial<TrackClientEventDeps> = {}): TrackClientEventDeps {
  return {
    allowlist: new Set(ALLOWED_TRACKING_EVENT_NAMES),
    hashValue: (value, salt) => Promise.resolve(hash(value, salt)),
    ipHashSalt: 'test-salt',
    countSessionEventsLastMinute: vi.fn().mockResolvedValue(0),
    countIpEventsLastMinute: vi.fn().mockResolvedValue(0),
    isIgnoredUser: vi.fn().mockResolvedValue(false),
    resolveUserId: vi.fn().mockResolvedValue(null),
    upsertSession: vi.fn().mockResolvedValue(undefined),
    insertEvents: vi.fn().mockResolvedValue(undefined),
    now: () => new Date('2026-11-23T05:00:00.000Z'),
    ...overrides,
  };
}

function post(
  body: unknown,
  headers: Record<string, string> = {},
): Request {
  return new Request('https://example.test/track-client-event', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify(body),
  });
}

const baseBody = {
  session: {
    id: SESSION_ID,
    visitor_id: 'visitor-1',
    landing_path: '/',
  },
  events: [{ event_name: 'page_view', page_path: '/' }],
};

describe('handleTrackClientEvent', () => {
  it('rejects disallowed event names', async () => {
    const insertEvents = vi.fn();
    const res = await handleTrackClientEvent(
      post({
        ...baseBody,
        events: [{ event_name: 'not_allowed', page_path: '/' }],
      }),
      deps({ insertEvents }),
    );
    expect(res.status).toBe(422);
    expect(insertEvents).not.toHaveBeenCalled();
  });

  it('rejects server-only events from the browser', async () => {
    const res = await handleTrackClientEvent(
      post({
        ...baseBody,
        events: [{ event_name: 'xp_awarded', page_path: '/' }],
      }),
      deps(),
    );
    expect(res.status).toBe(422);
  });

  it('returns 429 when session rate limit would be exceeded', async () => {
    const res = await handleTrackClientEvent(
      post(baseBody),
      deps({
        countSessionEventsLastMinute: vi
          .fn()
          .mockResolvedValue(RATE_LIMIT_PER_SESSION),
      }),
    );
    expect(res.status).toBe(429);
  });

  it('returns 429 when ip rate limit would be exceeded', async () => {
    const res = await handleTrackClientEvent(
      post(baseBody),
      deps({
        countIpEventsLastMinute: vi.fn().mockResolvedValue(RATE_LIMIT_PER_IP),
      }),
    );
    expect(res.status).toBe(429);
  });

  it('hashes ip before upserting session', async () => {
    const upsertSession = vi.fn().mockResolvedValue(undefined);
    await handleTrackClientEvent(
      post(baseBody, { 'x-forwarded-for': '203.0.113.10' }),
      deps({ upsertSession }),
    );
    expect(upsertSession).toHaveBeenCalledWith(
      expect.objectContaining({
        ipHash: hash('203.0.113.10', 'test-salt'),
      }),
    );
  });

  it('accepts allowlisted events and strips blocked properties', async () => {
    const insertEvents = vi.fn().mockResolvedValue(undefined);
    const res = await handleTrackClientEvent(
      post({
        ...baseBody,
        events: [
          {
            event_name: 'cta_click',
            page_path: '/works',
            properties: { target_key: 'x', email: 'secret@example.com' },
          },
        ],
      }),
      deps({ insertEvents }),
    );
    expect(res.status).toBe(200);
    expect(insertEvents).toHaveBeenCalledWith([
      expect.objectContaining({
        event_name: 'cta_click',
        properties: { target_key: 'x' },
      }),
    ]);
  });
});