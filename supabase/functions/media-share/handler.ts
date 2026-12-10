// Public: opens a Media Library share link for the page /s/<token> (D79). No session; the token is the key.
// The database decides everything (media_share_open); this handler validates input, hashes the IP and maps
// the answer to HTTP. Files come back as bucket keys: the page builds public URLs with its own project URL.

// The site, plus the local dev servers (5174 is the local-owner run in .claude/launch.json).
const ALLOWED_ORIGINS = new Set([
  'https://long18.github.io',
  'http://localhost:5173',
  'http://localhost:5174',
  'http://127.0.0.1:5173',
]);
const TOKEN_RE = /^[A-Za-z0-9_-]{16,64}$/;
const MAX_PASSWORD = 200;

export type ShareStatus = 'ok' | 'password' | 'wrong_password' | 'rate_limited' | 'not_found' | 'expired';
export type ShareAnswer = { status: ShareStatus } & Record<string, unknown>;

export type ShareDeps = {
  open: (token: string, password: string | null, ipHash: string) => Promise<ShareAnswer>;
  hashIp: (ip: string) => Promise<string>;
};

const HTTP: Record<ShareStatus, number> = {
  ok: 200,
  password: 401,
  wrong_password: 401,
  rate_limited: 429,
  not_found: 404,
  expired: 410,
};

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
    Vary: 'Origin',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

const json = (body: unknown, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });

export async function handleShare(req: Request, deps: ShareDeps): Promise<Response> {
  const origin = req.headers.get('origin');
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== 'POST') return json({ status: 'bad_request' }, 405, origin);

  let body: { token?: unknown; password?: unknown };
  try {
    body = (await req.json()) as typeof body;
  } catch {
    return json({ status: 'bad_request' }, 400, origin);
  }
  const token = typeof body.token === 'string' ? body.token : '';
  const password = typeof body.password === 'string' && body.password !== '' ? body.password : null;
  if (!TOKEN_RE.test(token) || (password !== null && password.length > MAX_PASSWORD)) {
    return json({ status: 'bad_request' }, 400, origin);
  }

  // The edge sets cf-connecting-ip; a client can write the first x-forwarded-for value and dodge the rate limit.
  const ip =
    req.headers.get('cf-connecting-ip')?.trim() || req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '0.0.0.0';
  try {
    const answer = await deps.open(token, password, await deps.hashIp(ip));
    const status = HTTP[answer.status] ? answer.status : 'not_found';
    return json(answer, HTTP[status], origin);
  } catch {
    return json({ status: 'error' }, 500, origin);
  }
}
