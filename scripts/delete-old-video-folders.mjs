#!/usr/bin/env node
// Delete old duplicate video folders (videos/ and legacy/videos/)

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!KEY) { console.error('Missing KEY'); process.exit(1); }

async function deleteFile(key) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
    method: 'DELETE', headers: { Authorization: `Bearer ${KEY}` },
  });
  if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
  return true;
}

async function main() {
  const toDelete = [
    // portfolio/videos/ - all 5 files
    'portfolio/videos/machingbaccarat.jpg',
    'portfolio/videos/machingbaccarat.mp4',
    'portfolio/videos/mugenhorror.mp4',
    'portfolio/videos/pinoracing.jpg',
    'portfolio/videos/pinoracing.mp4',
    // portfolio/legacy/videos/ - CryptoQuest only
    'portfolio/legacy/videos/CryptoQuest.mp4',
  ];

  console.log('Deleting old duplicate folders...\n');

  for (const key of toDelete) {
    try {
      await deleteFile(key);
      console.log(`✅ Deleted: ${key}`);
    } catch (e) {
      console.error(`❌ Failed: ${key} - ${e.message}`);
    }
  }

  console.log('\nDone! Old duplicate folders cleaned up.');
}

main().catch(console.error);