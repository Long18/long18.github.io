#!/usr/bin/env node
/**
 * Upload legacy repo files referenced by project_media to Supabase Storage (media bucket).
 * Requires remote anon key + temporary RLS policy (see scripts/migrate-legacy-media-policy.sql).
 *
 * Usage:
 *   node scripts/migrate-legacy-media-to-storage.mjs [--dry-run]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const SUPABASE_URL = process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co';
const SUPABASE_KEY =
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.SUPABASE_ANON_KEY ??
  process.env.VITE_SUPABASE_ANON_KEY;

const LEGACY_PATHS = [
  '/assets/images/application/ffats/client.png',
  '/assets/images/application/ffats/home.png',
  '/assets/images/application/ffats/logo.png',
  '/assets/images/application/ffats/map.png',
  '/assets/images/application/ffats/server.png',
  '/assets/images/application/ffats/shipper.png',
  '/assets/images/application/fn_home.png',
  '/assets/images/application/fn_recent.png',
  '/assets/images/application/icon_application.png',
  '/assets/images/avatar.png',
  '/assets/images/game/animal_huting.png',
  '/assets/images/game/BatteryManRun.png',
  '/assets/images/game/BG_HWG.png',
  '/assets/images/game/boombang.png',
  '/assets/images/game/cryptoquest.png',
  '/assets/images/game/DoggyMovement.png',
  '/assets/images/game/Homewithgrandma.png',
  '/assets/images/game/HWG.png',
  '/assets/images/game/menu_boombang.png',
  '/assets/images/game/mugenhorror.jpeg',
  '/assets/images/game/play.png',
  '/assets/images/game/ToiletTapTap.png',
  '/assets/videos/CryptoQuest.mp4',
  '/assets/videos/machingbaccarat.jpg',
  '/assets/videos/machingbaccarat.mp4',
  '/assets/videos/mugenhorror.mp4',
  '/assets/videos/pinoracing.jpg',
  '/assets/videos/pinoracing.mp4',
];

const dryRun = process.argv.includes('--dry-run');
const sqlOnly = process.argv.includes('--sql-only');

function legacyToObjectKey(assetPath) {
  const normalized = assetPath.replace(/^\/assets\//, '');
  return `portfolio/v4/${normalized}`;
}

export function publicUrl(objectKey) {
  const encoded = objectKey
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  return `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/public/media/${encoded}`;
}

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const map = {
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.gif': 'image/gif',
    '.webp': 'image/webp',
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
  };
  return map[ext] ?? 'application/octet-stream';
}

async function uploadObject(objectKey, filePath) {
  const body = fs.readFileSync(filePath);
  const url = `${SUPABASE_URL.replace(/\/$/, '')}/storage/v1/object/media/${objectKey}`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SUPABASE_KEY}`,
      'Content-Type': mimeFor(filePath),
      'Content-Length': String(body.length),
      'x-upsert': 'true',
    },
    body,
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${objectKey}: ${text}`);
  }
}

async function main() {
  if (!sqlOnly && !SUPABASE_KEY) {
    console.error('Missing SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  const mapping = [];
  for (const assetPath of LEGACY_PATHS) {
    const local = path.join(PUBLIC, assetPath.replace(/^\//, ''));
    if (!fs.existsSync(local)) {
      console.warn('skip missing', assetPath);
      continue;
    }
    const objectKey = legacyToObjectKey(assetPath);
    mapping.push({ assetPath, objectKey, publicUrl: publicUrl(objectKey), local });
  }

  if (dryRun) {
    console.log(JSON.stringify(mapping, null, 2));
    return;
  }

  if (!sqlOnly) {
    for (const row of mapping) {
      console.log('upload', row.objectKey);
      await uploadObject(row.objectKey, row.local);
    }
  }

  const updates = [];
  for (const row of mapping) {
    updates.push(
      `UPDATE public.project_media SET path = '${row.publicUrl.replace(/'/g, "''")}' WHERE path = '${row.assetPath.replace(/'/g, "''")}';`,
    );
    updates.push(
      `UPDATE public.project_media SET poster_path = '${row.publicUrl.replace(/'/g, "''")}' WHERE poster_path = '${row.assetPath.replace(/'/g, "''")}';`,
    );
  }
  updates.push(
    `UPDATE public.profile SET avatar_path = '${publicUrl(legacyToObjectKey('/assets/images/avatar.png')).replace(/'/g, "''")}' WHERE avatar_path = '/assets/images/avatar.png';`,
  );

  const out = `/tmp/update-legacy-media-urls.sql`;
  fs.writeFileSync(out, 'BEGIN;\n' + updates.join('\n') + '\nCOMMIT;\n');
  console.log('wrote', out, updates.length, 'statements');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});