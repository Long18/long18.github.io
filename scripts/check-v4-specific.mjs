#!/usr/bin/env node
// Check specific v4 folders

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!KEY) { console.error('Missing KEY'); process.exit(1); }

async function listStorage(prefix) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/list/media`, {
    method: 'POST', headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ prefix }),
  });
  if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
  return res.json();
}

async function checkFolder(folder) {
  const items = await listStorage(`portfolio/v4/${folder}/`);
  console.log(`\n📁 portfolio/v4/${folder}/`);
  for (const item of items) {
    if (item.metadata) {
      console.log(`  ${item.name}  ${(item.metadata.size/1e6).toFixed(1)} MB  ${item.metadata.mimetype}`);
    } else if (item.name.endsWith('/')) {
      const sub = await listStorage(`portfolio/v4/${folder}/${item.name}`);
      for (const s of sub) {
        if (s.metadata) {
          console.log(`  ${item.name}${s.name}  ${(s.metadata.size/1e6).toFixed(1)} MB  ${s.metadata.mimetype}`);
        }
      }
    }
  }
}

async function main() {
  const folders = ['crypto-quest', 'mugen-horror', 'matching-casino', 'pino-racing', 'site', 'fire-fire-fire', 'the-brave', 'ffats', 'fitness-scheduler', 'home-with-grandma', 'doggy-movement', 'toilet-tap-tap', 'hunting-animal', 'fair-pay'];
  for (const f of folders) await checkFolder(f);
}

main().catch(console.error);