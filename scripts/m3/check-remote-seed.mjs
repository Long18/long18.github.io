#!/usr/bin/env node
// Anon-key smoke check for portfolio seed on the personal remote project (puoxwtvjchihwjgnstpg).
import { createClient } from '@supabase/supabase-js';

const EXPECTED_REF = 'puoxwtvjchihwjgnstpg';
const EXPECTED = {
  profile: 1,
  project: 32,
  skill: 32,
  site_text: 39,
};

const url = process.env.VITE_SUPABASE_URL ?? '';
const key = process.env.VITE_SUPABASE_ANON_KEY ?? '';

if (!url.includes(EXPECTED_REF) || !key) {
  console.error(
    'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY (personal project only).',
  );
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false } });

async function count(table) {
  const { count, error } = await supabase
    .from(table)
    .select('*', { count: 'exact', head: true });
  if (error) throw error;
  return count ?? 0;
}

async function main() {
  const got = {
    profile: await count('profile'),
    project: await count('project'),
    skill: await count('skill'),
    site_text: await count('site_text'),
  };
  let ok = true;
  for (const [table, want] of Object.entries(EXPECTED)) {
    const have = got[table];
    const pass = have === want;
    if (!pass) ok = false;
    console.log(`${table}: ${have} (expected ${want}) ${pass ? 'ok' : 'FAIL'}`);
  }
  process.exit(ok ? 0 : 1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});