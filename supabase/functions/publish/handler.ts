const ALLOWED_ORIGINS = new Set([
  'https://long18.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5174',
  'http://localhost:5174',
]);

export type PublishDeps = {
  isOwner: (authHeader: string) => Promise<boolean>;
  dispatch: () => Promise<Response>;
  now: () => Date;
};

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type',
    'Content-Type': 'application/json',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    headers['Access-Control-Allow-Origin'] = origin;
  }
  return headers;
}

function json(
  body: unknown,
  status: number,
  origin: string | null,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: corsHeaders(origin),
  });
}

export async function handlePublish(
  req: Request,
  deps: PublishDeps,
): Promise<Response> {
  const origin = req.headers.get('Origin');

  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders(origin) });
  }

  if (req.method !== 'POST') {
    return json({ error: 'method_not_allowed' }, 405, origin);
  }

  const authHeader = req.headers.get('Authorization');
  if (!authHeader) {
    return json({ error: 'unauthorized' }, 401, origin);
  }

  if (!(await deps.isOwner(authHeader))) {
    return json({ error: 'forbidden' }, 403, origin);
  }

  const dispatchRes = await deps.dispatch();
  if (!dispatchRes.ok) {
    return json({ error: 'dispatch_failed', status: dispatchRes.status }, 502, origin);
  }

  return json({ requestedAt: deps.now().toISOString() }, 202, origin);
}