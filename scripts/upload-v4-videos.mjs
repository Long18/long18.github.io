#!/usr/bin/env node
// Upload v4 VIDEOS only

import fs from 'node:fs';
import path from 'node:path';
import { localAssets } from './portfolio-v4-media-catalog.mjs';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const ASSETS = path.join(ROOT, '..', 'public');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dryRun = process.argv.includes('--dry-run');

async function uploadFile(localPath, key) {
  const body = fs.readFileSync(localPath);
  const sizeMB = (body.length / 1e6).toFixed(1);
  console.log(`${dryRun ? 'would upload' : 'uploading'} ${key} (${sizeMB} MB)`);

  if (dryRun) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15 * 60 * 1000);

  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${key}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'video/mp4', 'x-upsert': 'true' },
      body,
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`${res.status} ${key}: ${await res.text()}`);
    console.log(`  ✅ uploaded`);
  } finally { clearTimeout(timeout); }
}

async function main() {
  if (!dryRun && !KEY) { console.error('Missing KEY'); process.exit(1); }

  console.log('=== Uploading v4 VIDEOS ===\n');

  for (const asset of localAssets) {
    if (!asset.file.endsWith('.mp4')) continue;
    const localPath = path.join(ASSETS, asset.source.rel);
    if (!fs.existsSync(localPath)) { console.log(`⚠️  Missing: ${localPath}`); continue; }
    await uploadFile(localPath, asset.storageKey);
  }
  console.log('\nDone!');
}

main().catch(console.error);