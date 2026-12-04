#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..');

function run(cmd, args) {
  const res = spawnSync(cmd, args, { cwd: root, stdio: 'inherit' });
  if (res.status !== 0) {
    process.exit(res.status ?? 1);
  }
}

const hasRemote =
  process.env.VITE_SUPABASE_URL?.includes('puoxwtvjchihwjgnstpg') &&
  Boolean(process.env.VITE_SUPABASE_ANON_KEY);
if (!hasRemote) {
  console.log(
    'm3:ci-build-smoke: no VITE_SUPABASE_* — snapshot uses fixture (same fallback as Actions without secrets).',
  );
}

run(process.execPath, ['scripts/build-content-snapshot.mjs']);
run('pnpm', ['build']);
console.log('m3:ci-build-smoke: ok — matches pages.yml build job (snapshot + build).');