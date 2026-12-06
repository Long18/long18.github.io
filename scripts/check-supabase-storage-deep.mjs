#!/usr/bin/env node
// Check what's in Supabase Storage media bucket - deep check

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
  // Check games more deeply
  for (const game of ['DoggyMovement', 'FlappyBird', 'HomeWithGrandma', 'HutingAnimal', 'PinoRacing', 'ToiletTapTap']) {
    console.log(`\n--- Checking portfolio/games/${game}/Build/ ---`);
    const build = await listStorage(`portfolio/games/${game}/Build/`);
    console.log('Build:', JSON.stringify(build, null, 2));

    console.log(`\n--- Checking portfolio/games/${game}/StreamingAssets/ ---`);
    const streaming = await listStorage(`portfolio/games/${game}/StreamingAssets/`);
    console.log('StreamingAssets:', JSON.stringify(streaming, null, 2));
  }
}

main().catch(console.error);