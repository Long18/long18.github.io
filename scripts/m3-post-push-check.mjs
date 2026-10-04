#!/usr/bin/env node
// After `git push origin main`, confirms GitHub exposes the v4 Pages workflow.
import { execFileSync } from 'node:child_process';

const repo = 'Long18/long18.github.io';

function gh(args) {
  return execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
}

try {
  const raw = gh(['workflow', 'list', '-R', repo]);
  const hasPages = /pages\.yml|Deploy Pages/i.test(raw);
  console.log(raw);
  if (!hasPages) {
    console.error('\nMissing Deploy Pages (pages.yml). Push main if local is ahead of origin.');
    process.exit(1);
  }
  console.log('\nDeploy Pages workflow found — ready for repository_dispatch publish smoke.');
} catch (err) {
  console.error(err.stderr?.toString() || err.message);
  console.error('Run: gh auth login');
  process.exit(1);
}