#!/usr/bin/env node
// Stop: before the agent ends its turn, type-check when TypeScript changed and check docs when docs changed.
// Exit 2 keeps the agent working on the failure; stop_hook_active prevents a loop.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.env.CLAUDE_PROJECT_DIR ?? resolve(import.meta.dirname, '../..');
const input = JSON.parse(readFileSync(0, 'utf8') || '{}');
if (input.stop_hook_active) process.exit(0);

const run = (cmd, args) => spawnSync(cmd, args, { cwd: root, encoding: 'utf8' });
const changed = run('git', ['status', '--porcelain', '--untracked-files=all'])
  .stdout.split('\n')
  .map((line) => line.slice(3));

const checks = [];
if (changed.some((p) => /\.tsx?$/.test(p))) checks.push(['pnpm', ['-s', 'typecheck']]);
if (changed.some((p) => p.startsWith('docs/') || p === 'CLAUDE.md')) checks.push(['node', ['scripts/check-docs.mjs']]);

const failures = [];
for (const [cmd, args] of checks) {
  const result = run(cmd, args);
  if (result.status !== 0) {
    failures.push(`${cmd} ${args.join(' ')} failed:\n${(result.stdout + result.stderr).trim().slice(-3000)}`);
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n\n'));
  process.exit(2);
}
