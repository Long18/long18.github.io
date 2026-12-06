#!/usr/bin/env node
// Upload v4 IMAGES only (skip videos for now)

import fs from 'node:fs';
import path from 'node:path';
import { localAssets } from './portfolio-v4-media-catalog.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const ASSETS = path.join(ROOT, '..', 'public');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dryRun = process.argv.includes('--dry-run');

const IMAGE_MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

async function uploadFile(localPath, key, mime) {
  const body = fs.readFileSync(localPath);
  const sizeMB = (body.length / 1e6).toFixed(1);
  console.log(`${dryRun ? 'would upload' : 'uploading'} ${key} (${sizeMB} MB)`);

  if (dryRun) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000);

  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': mime, 'x-upsert': 'true' },
      body,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
    console.log(`  ✅ uploaded`);
  } finally { clearTimeout(timeout); }
}

async function main() {
  if (!dryRun && !KEY) { console.error('Missing KEY'); process.exit(1); }

  console.log('=== Uploading v4 IMAGES ===\n');

  for (const asset of localAssets) {
    if (asset.file.endsWith('.mp4')) continue; // Skip videos
    const localPath = path.join(ASSETS, asset.source.rel);
    if (!fs.existsSync(localPath)) { console.log(`⚠️  Missing: ${localPath}`); continue; }
    const mime = IMAGE_MIME[path.extname(asset.file).toLowerCase()] ?? 'application/octet-stream';
    await uploadFile(localPath, asset.storageKey, mime);
  }
  console.log('\nDone!');
}

main().catch(console.error);