import { describe, expect, it, vi } from 'vitest';

// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/media-share/handler';
type Answer = { status: string } & Record<string, unknown>;
type Deps = {
  open: (token: string, password: string | null, ipHash: string) => Promise<Answer>;
  hashIp: (ip: string) => Promise<string>;
};
type Handler = { handleShare: (req: Request, deps: Deps) => Promise<Response> };
const loadHandler = (): Promise<Handler> => import(/* @vite-ignore */ HANDLER_PATH);

const TOKEN = 'AbCdEfGhIjKlMnOpQrStUvWx';

function deps(answer: Answer = { status: 'ok', files: [] }) {
  return { open: vi.fn(async () => answer), hashIp: vi.fn(async (ip: string) => `hash:${ip}`) };
}

const post = (body: unknown, headers: Record<string, string> = {}) =>
  new Request('http://x/media-share', {
    method: 'POST',
    headers: { 'content-type': 'application/json', origin: 'https://long18.github.io', ...headers },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });

describe('media-share handler', () => {
  it('opens a link with the hashed first forwarded IP and allows the site origin', async () => {
    const { handleShare } = await loadHandler();
    const d = deps();
    const res = await handleShare(post({ token: TOKEN, password: 'pw' }, { 'x-forwarded-for': '1.2.3.4, 10.0.0.1' }), d);
    expect(res.status).toBe(200);
    expect(d.open).toHaveBeenCalledWith(TOKEN, 'pw', 'hash:1.2.3.4');
    expect(res.headers.get('access-control-allow-origin')).toBe('https://long18.github.io');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('prefers the edge IP over a forwarded header the client can write', async () => {
    const { handleShare } = await loadHandler();
    const d = deps();
    await handleShare(post({ token: TOKEN }, { 'x-forwarded-for': '6.6.6.6', 'cf-connecting-ip': '1.2.3.4' }), d);
    expect(d.open).toHaveBeenCalledWith(TOKEN, null, 'hash:1.2.3.4');
  });

  it('maps each answer to its HTTP status', async () => {
    const { handleShare } = await loadHandler();
    const cases: [string, number][] = [
      ['password', 401],
      ['wrong_password', 401],
      ['rate_limited', 429],
      ['not_found', 404],
      ['expired', 410],
    ];
    for (const [status, code] of cases) {
      const res = await handleShare(post({ token: TOKEN }), deps({ status }));
      expect([status, res.status]).toEqual([status, code]);
      expect(((await res.json()) as Answer).status).toBe(status);
    }
  });

  it('refuses bad input before asking the database', async () => {
    const { handleShare } = await loadHandler();
    const d = deps();
    for (const body of ['{', { token: 'short' }, { token: `${TOKEN}/..` }, { token: TOKEN, password: 'x'.repeat(201) }]) {
      expect((await handleShare(post(body), d)).status).toBe(400);
    }
    expect((await handleShare(new Request('http://x/media-share'), d)).status).toBe(405);
    expect(d.open).not.toHaveBeenCalled();
  });

  it('answers a preflight, gives no CORS grant to other origins and hides database errors', async () => {
    const { handleShare } = await loadHandler();
    const preflight = await handleShare(new Request('http://x', { method: 'OPTIONS', headers: { origin: 'http://localhost:5173' } }), deps());
    expect(preflight.status).toBe(204);
    const other = await handleShare(post({ token: TOKEN }, { origin: 'https://evil.example' }), deps());
    expect(other.headers.get('access-control-allow-origin')).toBeNull();
    const broken = await handleShare(post({ token: TOKEN }), { open: async () => Promise.reject(new Error('db down: secret')), hashIp: async () => 'h' });
    expect(broken.status).toBe(500);
    expect(await broken.text()).not.toContain('secret');
  });
});
