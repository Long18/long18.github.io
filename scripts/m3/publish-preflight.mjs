#!/usr/bin/env node
// Owner smoke helpers for bead 63z.3 — no secrets read from disk except public Supabase URL.
const EXPECTED_REF = 'puoxwtvjchihwjgnstpg';
const url = process.env.VITE_SUPABASE_URL ?? '';
const publishUrl = url.replace(/\/$/, '') + '/functions/v1/publish-workflow';

async function corsOk(origin) {
  const res = await fetch(publishUrl, { method: 'OPTIONS', headers: { Origin: origin } });
  const allow = res.headers.get('access-control-allow-origin');
  return { origin, status: res.status, allow };
}

async function main() {
  if (!url.includes(EXPECTED_REF)) {
    console.error(
      'Set VITE_SUPABASE_URL=https://puoxwtvjchihwjgnstpg.supabase.co (personal project only).',
    );
    process.exit(1);
  }
  console.log('publish endpoint:', publishUrl);
  for (const origin of [
    'https://long18.github.io',
    'http://127.0.0.1:5174',
    'http://localhost:5173',
  ]) {
    const row = await corsOk(origin);
    const ok = row.status === 204 && row.allow === origin;
    console.log(`CORS ${origin}: ${row.status} allow=${row.allow ?? '-'} ${ok ? 'ok' : 'FAIL'}`);
    if (!ok) process.exitCode = 1;
  }
  console.log(
    'Next: Supabase publish secrets GITHUB_DISPATCH_TOKEN; Actions VITE_SUPABASE_*; admin Publish site → pages workflow.',
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});