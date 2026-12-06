#!/usr/bin/env node
// Audit v4 storage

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

async function main() {
  const items = await listStorage('portfolio/v4/');
  console.log('v4 root items:', items.map(i => i.name));

  for (const item of items) {
    if (item.metadata === null && item.name.endsWith('/')) {
      console.log(`\n📁 portfolio/v4/${item.name}`);
      const subItems = await listStorage('portfolio/v4/' + item.name);
      for (const sub of subItems) {
        if (sub.metadata) {
          console.log(`  ${sub.name}  ${(sub.metadata.size/1e6).toFixed(1)} MB  ${sub.metadata.mimetype}`);
        } else if (sub.name.endsWith('/')) {
          const subSub = await listStorage('portfolio/v4/' + item.name + sub.name);
          for (const ss of subSub) {
            if (ss.metadata) {
              console.log(`    ${ss.name}  ${(ss.metadata.size/1e6).toFixed(1)} MB  ${ss.metadata.mimetype}`);
            }
          }
        }
      }
    }
  }
}

main().catch(console.error);