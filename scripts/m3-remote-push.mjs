#!/usr/bin/env node
// Owner-only helper: verifies account + local RLS, then runs `supabase db push`.
// Agents must not run this (docs/operations/local-supabase.md).
import { execFileSync, spawnSync } from 'node:child_process';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function run(cmd, args, opts = {}) {
  return spawnSync(cmd, args, { cwd: root, stdio: 'inherit', ...opts });
}

function ask(question) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

async function main() {
  console.log('m3-remote-push: portfolio personal project only (puoxwtvjchihwjgnstpg)\n');

  const guard = run('node', ['scripts/check-supabase-remote-ref.mjs'], { stdio: 'pipe' });
  if (guard.status !== 0) {
    process.stderr.write(guard.stderr ?? guard.stdout ?? '');
    console.error('\nFix: supabase login with your personal account, then re-run.');
    process.exit(1);
  }
  process.stdout.write(guard.stdout?.toString() ?? '');
  console.log();

  console.log('Running local pgTAP (pnpm db:test)…');
  if (run('pnpm', ['db:test']).status !== 0) {
    console.error('db:test failed; fix local migrations before pushing remote.');
    process.exit(1);
  }

  const answer = await ask(
    'Type yes to run `supabase db push` on the LINKED remote database: ',
  );
  if (answer !== 'yes') {
    console.log('Aborted.');
    process.exit(0);
  }

  const push = run('supabase', ['db push']);
  process.exit(push.status ?? 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});