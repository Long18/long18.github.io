#!/usr/bin/env node
// Fails when `supabase projects list` does not include the portfolio personal ref,
// so the owner does not link or push into a company account by mistake.
// Usage: node scripts/check-supabase-remote-ref.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const EXPECTED_REF = 'puoxwtvjchihwjgnstpg';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const linkedPath = join(root, 'supabase', '.temp', 'project-ref');

function main() {
  let raw;
  try {
    raw = execFileSync('supabase', ['projects', 'list', '-o', 'json'], {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`check-supabase-remote-ref: supabase CLI failed (${msg})`);
    console.error('Run: supabase login (personal account that owns the portfolio project).');
    process.exit(1);
  }

  let projects;
  try {
    projects = JSON.parse(raw);
  } catch {
    console.error('check-supabase-remote-ref: could not parse supabase projects JSON');
    process.exit(1);
  }

  if (!Array.isArray(projects)) {
    console.error('check-supabase-remote-ref: unexpected projects list shape');
    process.exit(1);
  }

  const match = projects.find((p) => p.id === EXPECTED_REF || p.ref === EXPECTED_REF);
  if (!match) {
    console.error(
      `check-supabase-remote-ref: ${EXPECTED_REF} is not in this CLI session (found ${projects.length} project(s)).`,
    );
    console.error(
      'Log in with your personal Supabase account (see docs/operations/local-supabase.md).',
    );
    console.error(`Visible refs: ${projects.map((p) => p.id).join(', ')}`);
    process.exit(1);
  }

  if (existsSync(linkedPath)) {
    const linked = readFileSync(linkedPath, 'utf8').trim();
    if (linked && linked !== EXPECTED_REF) {
      console.error(
        `check-supabase-remote-ref: linked ref is ${linked}, expected ${EXPECTED_REF}.`,
      );
      console.error(`Run: supabase link --project-ref ${EXPECTED_REF}`);
      process.exit(1);
    }
    if (linked === EXPECTED_REF) {
      console.log(`check-supabase-remote-ref: ok (linked ${EXPECTED_REF})`);
      return;
    }
  }

  console.log(`check-supabase-remote-ref: ok (${EXPECTED_REF} visible; not linked yet)`);
}

main();