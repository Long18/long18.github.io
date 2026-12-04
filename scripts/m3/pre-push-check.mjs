#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..', '..');
const workflowsDir = join(root, '.github/workflows');

function gh(args) {
  return spawnSync('gh', args, {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function fail(message) {
  console.error(`m3:pre-push-check: ${message}`);
  process.exit(1);
}

const workflowFiles = existsSync(workflowsDir)
  ? readdirSync(workflowsDir)
  : fail('missing .github/workflows');

if (!workflowFiles.includes('pages.yml')) {
  fail('pages.yml must exist before push');
}
if (workflowFiles.includes('deploy.yml') || workflowFiles.includes('static.yml')) {
  fail('remove legacy deploy.yml / static.yml before push (v4 uses pages.yml only)');
}

const contract = spawnSync(process.execPath, [join(root, 'scripts/check-pages-workflow.mjs')], {
  cwd: root,
  encoding: 'utf8',
});
if (contract.status !== 0) {
  process.stderr.write(contract.stderr ?? '');
  fail('check-pages-workflow failed');
}

let ahead = null;
const rev = spawnSync('git', ['rev-list', '--count', 'origin/main..HEAD'], {
  cwd: root,
  encoding: 'utf8',
});
if (rev.status === 0) {
  ahead = Number.parseInt(rev.stdout.trim(), 10);
  console.log(`commits ahead of origin/main: ${ahead}`);
  if (ahead === 0) {
    console.log('No local commits to push — run post-push smoke only if pages.yml was missing on GitHub.');
  }
} else {
  console.log('git: could not compare to origin/main (fetch or branch missing).');
}

const remoteTree = spawnSync(
  'git',
  ['ls-tree', '-r', '--name-only', 'origin/main', '.github/workflows'],
  { cwd: root, encoding: 'utf8' },
);
if (remoteTree.status === 0 && ahead && ahead > 0) {
  const remote = remoteTree.stdout
    .trim()
    .split('\n')
    .map((line) => line.replace(/^\.github\/workflows\//, ''))
    .filter(Boolean);
  const local = workflowFiles.slice().sort();
  const drop = remote.filter((name) => !local.includes(name));
  const introduce = local.filter((name) => !remote.includes(name));
  if (drop.length > 0) {
    console.log(`origin/main workflows dropped on push: ${drop.join(', ')}`);
  }
  if (introduce.length > 0) {
    console.log(`workflows introduced on push: ${introduce.join(', ')}`);
  }
}

const ghReady = gh(['auth', 'status']);
if (ghReady.status !== 0) {
  console.log('gh: not authenticated — post-push workflow list check skipped.');
} else {
  const list = gh(['workflow', 'list', '-R', 'Long18/long18.github.io']);
  if (list.status === 0) {
    const hasV4 = /pages\.yml|Deploy Pages/i.test(list.stdout);
    if (!hasV4 && ahead && ahead > 0) {
      console.log('GitHub: no Deploy Pages workflow yet — push main, then pnpm m3:post-push-check.');
    } else if (!hasV4) {
      console.log('GitHub: Deploy Pages missing — ensure main includes pages.yml.');
    }
  }
}

if (process.env.VITE_SUPABASE_URL?.includes('puoxwtvjchihwjgnstpg')) {
  const preflight = spawnSync('pnpm', ['m3:publish-preflight'], {
    cwd: root,
    stdio: 'inherit',
    shell: false,
  });
  if (preflight.status !== 0) {
    process.exit(preflight.status ?? 1);
  }
} else {
  console.log(
    'Optional: VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co pnpm m3:publish-preflight',
  );
}

console.log('m3:pre-push-check: ok — next: git push origin main → m3:post-push-check → admin Publish site.');