// Daily purge of the Media Library (D75): removes objects through the Storage API, then the rows.
// Called by pg_cron with the shared secret, or by the owner (Empty trash) with their session.

const ALLOWED_ORIGINS = new Set([
  'https://long18.github.io',
  'http://localhost:5173',
  'http://127.0.0.1:5174',
  'http://localhost:5174',
]);

const BATCH = 100;

export type PurgePlan = {
  asset_ids: string[];
  folder_ids: string[];
  version_keys: string[];
  object_keys: string[];
};

export type PurgeDeps = {
  cronSecret: string | undefined;
  isOwner: (authHeader: string) => Promise<boolean>;
  due: () => Promise<PurgePlan>;
  /** Returns an error message, or null when every key was removed. */
  removeObjects: (keys: string[]) => Promise<string | null>;
  done: (plan: PurgePlan) => Promise<string | null>;
};

function corsHeaders(origin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers':
      'authorization, x-client-info, apikey, content-type, x-media-purge-secret',
    'Content-Type': 'application/json',
  };
  if (origin && ALLOWED_ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return headers;
}

function json(body: unknown, status: number, origin: string | null): Response {
  return new Response(JSON.stringify(body), { status, headers: corsHeaders(origin) });
}

function sameSecret(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function authorised(req: Request, deps: PurgeDeps): Promise<boolean> {
  const secret = req.headers.get('x-media-purge-secret');
  if (secret && deps.cronSecret && sameSecret(secret, deps.cronSecret)) return true;
  const auth = req.headers.get('Authorization');
  return Boolean(auth) && (await deps.isOwner(auth as string));
}

export async function handlePurge(req: Request, deps: PurgeDeps): Promise<Response> {
  const origin = req.headers.get('Origin');
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: corsHeaders(origin) });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405, origin);
  if (!(await authorised(req, deps))) return json({ error: 'forbidden' }, 403, origin);

  const plan = await deps.due();
  // Objects first: a row is only deleted once nothing it pointed at is left behind; a failed run is retried whole.
  for (let i = 0; i < plan.object_keys.length; i += BATCH) {
    const error = await deps.removeObjects(plan.object_keys.slice(i, i + BATCH));
    if (error) return json({ error: 'storage', detail: error }, 502, origin);
  }
  const error = await deps.done(plan);
  if (error) return json({ error: 'database', detail: error }, 500, origin);
  return json(
    {
      objects: plan.object_keys.length,
      assets: plan.asset_ids.length,
      folders: plan.folder_ids.length,
      versions: plan.version_keys.length,
    },
    200,
    origin,
  );
}
