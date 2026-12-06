#!/usr/bin/env node
// Check legacy videos folder

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

async function listStorage(prefix) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/media`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ prefix }),
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

async function main() {
  console.log('Checking portfolio/legacy/videos/...');
  const videos = await listStorage('portfolio/legacy/videos/');
  console.log('Legacy Videos:', JSON.stringify(videos, null, 2));
}

main().catch(console.error);