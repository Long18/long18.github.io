#!/usr/bin/env node
// Delete legacy/videos folder from Supabase Storage

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

async function deleteFile(key) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
    method: 'DELETE',
    headers: {
      Authorization: `Bearer ${KEY}`,
    },
  });
  if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
  return true;
}

async function main() {
  const filesToDelete = [
    'portfolio/legacy/videos/CryptoQuest.mp4',
    'portfolio/legacy/videos/machingbaccarat.jpg',
    'portfolio/legacy/videos/machingbaccarat.mp4',
    'portfolio/legacy/videos/mugenhorror.mp4',
    'portfolio/legacy/videos/pinoracing.jpg',
    'portfolio/legacy/videos/pinoracing.mp4',
  ];

  console.log('Deleting legacy/videos folder...\n');

  for (const key of filesToDelete) {
    try {
      await deleteFile(key);
      console.log(`✅ Deleted: ${key}`);
    } catch (e) {
      console.error(`❌ Failed: ${key} - ${e.message}`);
    }
  }

  console.log('\nDone!');
}

main().catch(console.error);