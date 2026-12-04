#!/usr/bin/env node
// Uploads the archived Unity WebGL builds (Games/<name>/Build/*) to the Storage `media` bucket under portfolio/games/.
// The pages in public/Games/<name>/index.html load their Build files from there (see docs/assets/pipeline.md).
// `.gz` files are stored unpacked: Storage sends no Content-Encoding header and those loaders have no JS fallback.
// Usage: SUPABASE_SERVICE_ROLE_KEY=… node scripts/upload-games-to-storage.mjs [--dry-run]
import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const GAMES = path.join(ROOT, 'Games');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const dryRun = process.argv.includes('--dry-run');

const MIME = { '.js': 'application/javascript', '.wasm': 'application/wasm' };

const uploads = fs.readdirSync(GAMES).flatMap((game) => {
  const dir = path.join(GAMES, game, 'Build');
  return fs.readdirSync(dir).map((file) => {
    const name = file.replace(/\.gz$/, '');
    return { local: path.join(dir, file), gz: file !== name, key: `portfolio/games/${game}/Build/${name}` };
  });
});

if (!dryRun && !KEY) {
  console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

for (const u of uploads) {
  const body = u.gz ? gunzipSync(fs.readFileSync(u.local)) : fs.readFileSync(u.local);
  console.log(`${dryRun ? 'would upload' : 'upload'} ${u.key} (${(body.length / 1e6).toFixed(1)} MB)`);
  if (dryRun) continue;
  const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${u.key}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      'Content-Type': MIME[path.extname(u.key)] ?? 'application/octet-stream',
      'x-upsert': 'true',
    },
    body,
  });
  if (!res.ok) throw new Error(`${res.status} ${u.key}: ${await res.text()}`);
}
