import { loadEnv } from 'vite';

// Vite bundles the config, so this TS import resolves at dev time.
import { isLocalSupabaseUrl } from '../../src/admin/local-supabase-url.ts';
import { resolveServiceRoleJwt } from './local-owner-service-key.mjs';

const ROUTE = '/__local-owner-session';

async function postJson(url, body, headers) {
  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  const json = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(json.msg ?? json.error_description ?? `HTTP ${response.status}`);
  return json;
}

function send(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

// Dev-only: mints an owner session on the local Supabase stack without sending mail.
export function localOwnerPlugin() {
  let env = {};
  return {
    name: 'local-owner-session',
    apply: 'serve',
    configResolved(config) {
      env = { ...loadEnv(config.mode, config.root, ''), ...process.env, LOCAL_OWNER_ROOT: config.root };
    },
    configureServer(server) {
      server.middlewares.use(ROUTE, async (req, res) => {
        const url = env.VITE_SUPABASE_URL;
        if (req.method !== 'POST' || !isLocalSupabaseUrl(url)) return send(res, 404, { error: 'Not found' });
        const email = env.LOCAL_OWNER_EMAIL;
        if (!email) return send(res, 400, { error: 'LOCAL_OWNER_EMAIL is not set' });
        if (!env.SUPABASE_SERVICE_ROLE_KEY && !env.SUPABASE_SERVICE_ROLE_JWT) {
          return send(res, 400, { error: 'SUPABASE_SERVICE_ROLE_KEY is not set' });
        }
        try {
          const serviceKey = await resolveServiceRoleJwt(env);
          const auth = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` };
          const link = await postJson(`${url}/auth/v1/admin/generate_link`, { type: 'magiclink', email }, auth);
          const tokenHash = link.hashed_token ?? link.properties?.hashed_token;
          const session = await postJson(
            `${url}/auth/v1/verify`,
            { type: 'magiclink', token_hash: tokenHash },
            { apikey: serviceKey },
          );
          send(res, 200, { access_token: session.access_token, refresh_token: session.refresh_token });
        } catch (error) {
          send(res, 502, { error: error instanceof Error ? error.message : 'Local sign-in failed' });
        }
      });
    },
  };
}
