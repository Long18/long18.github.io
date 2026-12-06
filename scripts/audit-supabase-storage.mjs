#!/usr/bin/env node
// Full audit of Supabase Storage media bucket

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
  console.log('=== FULL SUPABASE STORAGE AUDIT ===\n');

  const prefixes = [
    'portfolio/apk/',
    'portfolio/videos/',
    'portfolio/legacy/videos/',
    'portfolio/zip/',
    'portfolio/games/',
  ];

  let allFiles = [];

  for (const prefix of prefixes) {
    const items = await listStorage(prefix);
    for (const item of items) {
      if (item.metadata) {
        allFiles.push({
          path: prefix + item.name,
          size: item.metadata.size,
          mimetype: item.metadata.mimetype,
          etag: item.metadata.eTag,
          updated: item.updated_at,
        });
      }
    }
  }

  // Group by top-level folder
  const groups = {};
  for (const file of allFiles) {
    const parts = file.path.split('/');
    const topFolder = parts[1] || 'root';
    if (!groups[topFolder]) groups[topFolder] = [];
    groups[topFolder].push(file);
  }

  // Print summary
  for (const [folder, files] of Object.entries(groups)) {
    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    const sizeMB = (totalSize / 1e6).toFixed(1);
    console.log(`\n📁 portfolio/${folder}/ (${files.length} files, ${sizeMB} MB)`);

    // Check for duplicates by filename
    const byName = {};
    for (const f of files) {
      const name = f.path.split('/').pop();
      if (!byName[name]) byName[name] = [];
      byName[name].push(f);
    }

    for (const [name, dupes] of Object.entries(byName)) {
      if (dupes.length > 1) {
        console.log(`  ⚠️  DUPLICATE: ${name} (${dupes.length} copies)`);
        for (const d of dupes) {
          console.log(`     - ${d.path} (${(d.size/1e6).toFixed(1)} MB)`);
        }
      }
    }

    // List all files
    for (const f of files) {
      console.log(`  ${f.path}  ${(f.size/1e6).toFixed(1)} MB  ${f.mimetype}`);
    }
  }

  // Total
  const totalSize = allFiles.reduce((sum, f) => sum + f.size, 0);
  console.log(`\n=== TOTAL: ${allFiles.length} files, ${(totalSize/1e6).toFixed(1)} MB ===`);
}

main().catch(console.error);