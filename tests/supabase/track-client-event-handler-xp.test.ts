import { describe, expect, it, vi } from 'vitest';

// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/track-client-event/handler';
type Handler = (req: Request, deps: Record<string, unknown>) => Promise<Response>;
const loadHandler = async (): Promise<Handler> =>
  ((await import(/* @vite-ignore */ HANDLER_PATH)) as { handleTrackClientEvent: Handler }).handleTrackClientEvent;

const SESSION_ID = '11111111-1111-4111-8111-111111111111';

function deps(userId: string | null, over: Record<string, unknown> = {}) {
  return {
    allowlist: new Set(['gate_passed', 'page_view']),
    hashValue: async (value: string) => `hash:${value}`,
    ipHashSalt: 'salt',
    countSessionEventsLastMinute: async () => 0,
    countIpEventsLastMinute: async () => 0,
    isIgnoredUser: async () => false,
    resolveUserId: async () => userId,
    upsertSession: async () => undefined,
    lookupNetwork: async () => null,
    insertEvents: vi.fn(async () => undefined),
    incrementProjectPlayCount: async () => undefined,
    mergeAnonymousVisitor: async () => undefined,
    now: () => new Date('2026-12-08T00:00:00Z'),
    loadXpRules: async () => [{ key: 'gate_passed', event_names: ['gate_passed'], counted: 'once' }],
    loadVisitorXpEvents: async () => [],
    awardXp: vi.fn(async () => ({ awarded: true, rule_key: 'gate_passed', xp: 10 })),
    ...over,
  };
}

function request(tier: 'experience' | 'pseudonymous') {
  return new Request('https://example.test/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer token' },
    body: JSON.stringify({
      session: { id: SESSION_ID, visitor_id: 'visitor-1', privacy_tier: tier },
      events: [{ event_name: 'gate_passed', page_path: '/', properties: { stage: 'player' } }],
    }),
  });
}

describe('track-client-event XP', () => {
  it('awards a signed-in Experience session and returns the awards', async () => {
    const handle = await loadHandler();
    const d = deps('user-1');
    const res = await handle(request('experience'), d);
    expect(res.status).toBe(200);
    expect(d.awardXp).toHaveBeenCalledWith('gate_passed', 'once', 'user-1');
    expect(await res.json()).toMatchObject({ accepted: 1, awards: [{ rule_key: 'gate_passed', xp: 10 }] });
  });

  it('awards nothing without Experience consent, even when signed in', async () => {
    const handle = await loadHandler();
    const d = deps('user-1');
    const res = await handle(request('pseudonymous'), d);
    expect(d.awardXp).not.toHaveBeenCalled();
    expect(await res.json()).toMatchObject({ accepted: 1, awards: [] });
  });

  it('awards nothing to a guest', async () => {
    const handle = await loadHandler();
    const d = deps(null);
    await handle(request('experience'), d);
    expect(d.awardXp).not.toHaveBeenCalled();
  });

  it('reads the token from the body of an unload beacon, which can send no Authorization header', async () => {
    const handle = await loadHandler();
    const resolveUserId = vi.fn(async (token: string | null) => (token === 'beacon-token' ? 'user-1' : null));
    const d = deps(null, { resolveUserId });
    const res = await handle(
      new Request('https://example.test/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session: { id: SESSION_ID, visitor_id: 'visitor-1', privacy_tier: 'experience' },
          events: [{ event_name: 'gate_passed', page_path: '/' }],
          access_token: 'beacon-token',
        }),
      }),
      d,
    );
    expect(resolveUserId).toHaveBeenCalledWith('beacon-token');
    expect(d.awardXp).toHaveBeenCalledWith('gate_passed', 'once', 'user-1');
    expect(await res.json()).toMatchObject({ accepted: 1 });
  });

  it('prefers the Authorization header over a token in the body', async () => {
    const handle = await loadHandler();
    const resolveUserId = vi.fn(async () => 'user-1');
    const req = request('experience');
    const body = { ...(await req.clone().json()), access_token: 'body-token' };
    await handle(new Request(req, { body: JSON.stringify(body) }), deps(null, { resolveUserId }));
    expect(resolveUserId).toHaveBeenCalledWith('token');
  });

  it('keeps the events when awarding fails', async () => {
    const handle = await loadHandler();
    const d = deps('user-1', { awardXp: vi.fn(async () => Promise.reject(new Error('db down'))) });
    const error = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const res = await handle(request('experience'), d);
    expect(res.status).toBe(200);
    expect(d.insertEvents).toHaveBeenCalled();
    expect(await res.json()).toMatchObject({ accepted: 1, awards: [] });
    error.mockRestore();
  });
});
