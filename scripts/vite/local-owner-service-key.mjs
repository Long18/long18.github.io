import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

/** Auth Admin (`generate_link`) wants the JWT service_role key, not `sb_secret_…`. */
export function isJwtServiceRoleKey(key) {
  return typeof key === 'string' && key.startsWith('eyJ');
}

/**
 * Prefer an explicit JWT, then a JWT-shaped SERVICE_ROLE_KEY, then `supabase status`.
 * Newer CLI prints both SERVICE_ROLE_KEY (JWT) and SECRET_KEY (sb_secret_); only JWT works here.
 */
export async function resolveServiceRoleJwt(env, { statusRunner } = {}) {
  const fromEnv = [env.SUPABASE_SERVICE_ROLE_JWT, env.SUPABASE_SERVICE_ROLE_KEY].find(isJwtServiceRoleKey);
  if (fromEnv) return fromEnv;

  const run =
    statusRunner ??
    (async () => {
      const { stdout } = await execFileAsync('supabase', ['status', '-o', 'json'], {
        cwd: env.LOCAL_OWNER_ROOT || process.cwd(),
        encoding: 'utf8',
        maxBuffer: 2 * 1024 * 1024,
      });
      return JSON.parse(stdout);
    });

  try {
    const status = await run();
    if (isJwtServiceRoleKey(status?.SERVICE_ROLE_KEY)) return status.SERVICE_ROLE_KEY;
  } catch {
    // Fall through to the named error below.
  }

  throw new Error(
    'Auth admin needs the JWT service_role key from `supabase status` (starts with eyJ), not sb_secret_. Set SUPABASE_SERVICE_ROLE_KEY or SUPABASE_SERVICE_ROLE_JWT.',
  );
}
