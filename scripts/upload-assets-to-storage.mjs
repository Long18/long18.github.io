#!/usr/bin/env node
// Uploads APKs, videos, and ZIPs from public/assets/ to Supabase Storage media bucket
// Usage: SUPABASE_SERVICE_ROLE_KEY=… node scripts/upload-assets-to-storage.mjs [--dry-run]

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const ASSETS = path.join(ROOT, '..', 'public', 'assets');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dryRun = process.argv.includes('--dry-run');

const MIME = {
  '.apk': 'application/vnd.android.package-archive',
  '.zip': 'application/zip',
  '.rar': 'application/x-rar-compressed',
  '.mp4': 'video/mp4',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ktx2': 'image/ktx2',
  '.glb': 'model/gltf-binary',
  '.mp3': 'audio/mpeg',
  '.otf': 'font/otf',
  '.ttf': 'font/ttf',
  '.ico': 'image/x-icon',
  '.css': 'text/css',
  '.js': 'application/javascript',
};

const UPLOAD_DIRS = [
  { local: path.join(ASSETS, 'apk'), prefix: 'portfolio/apk/' },
  { local: path.join(ASSETS, 'videos'), prefix: 'portfolio/videos/' },
  { local: path.join(ASSETS, 'zip'), prefix: 'portfolio/zip/' },
];

async function uploadFile(localPath, key, mime) {
  const body = fs.readFileSync(localPath);
  const sizeMB = (body.length / 1e6).toFixed(1);
  console.log(`${dryRun ? 'would upload' : 'uploading'} ${key} (${sizeMB} MB)`);

  if (dryRun) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5 * 60 * 1000); // 5 min timeout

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

    for (const rel of files) {
      const localPath = path.join(local, rel);
      if (!fs.statSync(localPath).isFile()) continue;
      if (path.basename(rel).startsWith('.')) continue;

      const key = prefix + rel.split(path.sep).join('/');
      const mime = MIME[path.extname(rel).toLowerCase()] ?? 'application/octet-stream';
      await uploadFile(localPath, key, mime);
    }
  }

  console.log('\nDone!');
}

main().catch(console.error);