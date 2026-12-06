#!/usr/bin/env node
// Uploads only videos and ZIPs from public/assets/ to Supabase Storage media bucket

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const ASSETS = path.join(ROOT, '..', 'public', 'assets');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dryRun = process.argv.includes('--dry-run');

const MIME = {
  '.zip': 'application/zip',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
};

const UPLOAD_DIRS = [
  { local: path.join(ASSETS, 'zip'), prefix: 'portfolio/zip/' },
  { local: path.join(ASSETS, 'videos'), prefix: 'portfolio/videos/' },
];

async function uploadFile(localPath, key, mime) {
  const body = fs.readFileSync(localPath);
  const sizeMB = (body.length / 1e6).toFixed(1);
  console.log(`${dryRun ? 'would upload' : 'uploading'} ${key} (${sizeMB} MB)`);

  if (dryRun) return;

  // Use different timeouts based on file size
  const timeoutMs = body.length > 50 * 1024 * 1024 ? 20 * 60 * 1000 : 5 * 60 * 1000;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KEY}`,
        'Content-Type': mime,
        'x-upsert': 'true',
      },
      body,
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
    console.log(`  ✓ uploaded successfully`);
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  if (!dryRun && !KEY) {
    console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  for (const { local, prefix } of UPLOAD_DIRS) {
    if (!fs.existsSync(local)) {
      console.log(`Skipping missing directory: ${local}`);
      continue;
    }

    console.log(`\n--- Scanning ${local} ---`);
    const files = fs.readdirSync(local, { recursive: true });

    // Sort by size ascending (small files first)
    const fileInfos = [];
    for (const rel of files) {
      const localPath = path.join(local, rel);
      if (!fs.statSync(localPath).isFile()) continue;
      if (path.basename(rel).startsWith('.')) continue;
      const stats = fs.statSync(localPath);
      fileInfos.push({ rel, localPath, size: stats.size });
    }
    fileInfos.sort((a, b) => a.size - b.size);

    for (const { rel, localPath, size } of fileInfos) {
      const key = prefix + rel.split(path.sep).join('/');
      const mime = MIME[path.extname(rel).toLowerCase()] ?? 'application/octet-stream';
      await uploadFile(localPath, key, mime);
    }
  }

  console.log('\nDone!');
}

main().catch(console.error);