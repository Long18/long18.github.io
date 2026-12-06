#!/usr/bin/env node
// Check v4 video paths exist

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

async function listStorage(prefix) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/media`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix }),
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

async function main() {
  const v4Videos = [
    'portfolio/v4/crypto-quest/gameplay-trailer.mp4',
    'portfolio/v4/mugen-horror/gameplay-trailer.mp4',
    'portfolio/v4/matching-casino/cover.jpg',
    'portfolio/v4/matching-casino/gameplay-trailer.mp4',
    'portfolio/v4/pino-racing/cover.jpg',
    'portfolio/v4/pino-racing/gameplay-trailer.mp4',
  ];

  console.log('Checking v4 video paths...\n');
  for (const key of v4Videos) {
    const items = await listStorage(key);
    if (items.length > 0 && items[0].metadata) {
      const m = items[0].metadata;
      console.log(`✅ ${key}  ${(m.size/1e6).toFixed(1)} MB  ${m.mimetype}`);
    } else {
      console.log(`❌ MISSING: ${key}`);
    }
  }
}

main().catch(console.error);