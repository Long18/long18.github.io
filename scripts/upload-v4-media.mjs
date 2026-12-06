#!/usr/bin/env node
// Upload v4 media from local assets to portfolio/v4/ in Supabase Storage
// Usage: SUPABASE_SERVICE_ROLE_KEY=… node scripts/upload-v4-media.mjs [--dry-run]

import fs from 'node:fs';
import path from 'node:path';
import { localAssets } from './portfolio-v4-media-catalog.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const ASSETS = path.join(ROOT, '..', 'public');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dryRun = process.argv.includes('--dry-run');

const MIME = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.mp4': 'video/mp4',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

async function uploadFile(localPath, key, mime, opts = {}) {
  const body = fs.readFileSync(localPath);
  const sizeMB = (body.length / 1e6).toFixed(1);
  console.log(`${dryRun ? 'would upload' : 'uploading'} ${key} (${sizeMB} MB)`);

  if (dryRun) return;

  // Compress video if maxBytes specified
  let uploadBody = body;
  let uploadMime = mime;
  if (opts.maxBytes && body.length > opts.maxBytes && mime.startsWith('video/')) {
    console.log(`  ⚠️  Video ${sizeMB} MB exceeds ${(opts.maxBytes/1e6).toFixed(1)} MB - skipping (need compression)`);
    return;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10 * 60 * 1000);

  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KEY}`,
        'Content-Type': uploadMime,
        'x-upsert': 'true',
      },
      body: uploadBody,
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
    console.log(`  ✅ uploaded`);
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  if (!dryRun && !KEY) {
    console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  console.log('=== Uploading v4 media ===\n');

  for (const asset of localAssets) {
    const localPath = path.join(ASSETS, asset.source.rel);
    if (!fs.existsSync(localPath)) {
      console.log(`⚠️  Missing local: ${localPath}`);
      continue;
    }

    const mime = MIME[path.extname(asset.file).toLowerCase()] ?? 'application/octet-stream';
    await uploadFile(localPath, asset.storageKey, mime, asset.opts);
  }

  console.log('\nDone!');
}

main().catch(console.error);