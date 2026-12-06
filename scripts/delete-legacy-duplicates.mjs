#!/usr/bin/env node
// Delete only duplicate files from legacy/videos (keep CryptoQuest.mp4)

const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

async function deleteFile(key) {
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${KEY}` },
  });
  if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
  return true;
}

async function main() {
  // CHỈ xóa 5 file trùng lặp, KHÔNG xóa CryptoQuest.mp4
  const duplicates = [
    'portfolio/legacy/videos/machingbaccarat.jpg',
    'portfolio/legacy/videos/machingbaccarat.mp4',
    'portfolio/legacy/videos/mugenhorror.mp4',
    'portfolio/legacy/videos/pinoracing.jpg',
    'portfolio/legacy/videos/pinoracing.mp4',
  ];

  console.log('Deleting duplicate files from legacy/videos...\n');

  for (const key of duplicates) {
    try {
      await deleteFile(key);
      console.log(`✅ Deleted: ${key}`);
    } catch (e) {
      console.error(`❌ Failed: ${key} - ${e.message}`);
    }
  }

  console.log('\n⚠️  Kept: portfolio/legacy/videos/CryptoQuest.mp4 (unique)');
  console.log('Done!');
}

main().catch(console.error);