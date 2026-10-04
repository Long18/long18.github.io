import { describe, expect, it, vi } from 'vitest';

import { handlePublish, type PublishDeps } from '../../supabase/functions/publish/handler';

const SECRET = 'super-secret-dispatch-token';
const FIXED = new Date('2026-11-22T12:00:00.000Z');

function deps(overrides: Partial<PublishDeps> = {}): PublishDeps {
  return {
    isOwner: overrides.isOwner ?? vi.fn().mockResolvedValue(true),
    dispatch:
      overrides.dispatch ??
      vi.fn().mockResolvedValue(new Response(null, { status: 204 })),
    now: overrides.now ?? (() => FIXED),
  };
}

function req(
  method: string,
  opts: { authorization?: string; origin?: string } = {},
): Request {
  const headers = new Headers();
  if (opts.authorization) headers.set('Authorization', opts.authorization);
  if (opts.origin) headers.set('Origin', opts.origin);
  return new Request('https://example.test/publish', { method, headers });
}

describe('handlePublish', () => {
  it('OPTIONS returns CORS preflight for allowed origin', async () => {
    const res = await handlePublish(
      req('OPTIONS', { origin: 'http://localhost:5173' }),
      deps(),
    );
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://localhost:5173',
    );
  });

  it('OPTIONS allows admin-remote dev origin on port 5174', async () => {
    const res = await handlePublish(
      req('OPTIONS', { origin: 'http://127.0.0.1:5174' }),
      deps(),
    );
    expect(res.status).toBe(204);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(
      'http://127.0.0.1:5174',
    );
  });

  it('non-POST returns 405', async () => {
    const res = await handlePublish(req('GET'), deps());
    expect(res.status).toBe(405);
  });

  it('POST without Authorization returns 401', async () => {
    const res = await handlePublish(req('POST'), deps());
    expect(res.status).toBe(401);
  });

  it('POST with non-owner session returns 403', async () => {
    const res = await handlePublish(
      req('POST', { authorization: 'Bearer x' }),
      deps({ isOwner: vi.fn().mockResolvedValue(false) }),
    );
    expect(res.status).toBe(403);
  });

  it('dispatch failure returns 502 with upstream status, not the token', async () => {
    const dispatch = vi.fn().mockResolvedValue(
      new Response(`used ${SECRET}`, { status: 401 }),
    );
    const res = await handlePublish(
      req('POST', { authorization: 'Bearer owner' }),
      deps({ dispatch }),
    );
    expect(res.status).toBe(502);
    const text = await res.text();
    expect(text).toContain('"status":401');
    expect(text).not.toContain(SECRET);
  });

  it('success returns 202 requestedAt with CORS for production origin', async () => {
    const res = await handlePublish(
      req('POST', {
        authorization: 'Bearer owner',
        origin: 'https://long18.github.io',
      }),
      deps(),
    );
    expect(res.status).toBe(202);
    expect(res.headers.get('Access-Control-Allow-Origin')).toBe(
      'https://long18.github.io',
    );
    await expect(res.json()).resolves.toEqual({
      requestedAt: FIXED.toISOString(),
    });
    const bodyAgain = JSON.stringify({ requestedAt: FIXED.toISOString() });
    expect(bodyAgain).not.toContain(SECRET);
  });
});