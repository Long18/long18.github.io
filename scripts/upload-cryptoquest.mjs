#!/usr/bin/env node
// Upload only CryptoQuest.mp4 (the 79MB file)

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Z]:)/, '$1');
const LOCAL_FILE = path.join(ROOT, '..', 'public', 'assets', 'videos', 'CryptoQuest.mp4');
const SUPABASE_URL = (process.env.SUPABASE_URL ?? 'https://puoxwtvjchihwjgnstpg.supabase.co').replace(/\/$/, '');
const KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const KEY_NAME = 'portfolio/videos/CryptoQuest.mp4';

async function main() {
  if (!KEY) {
    console.error('Missing SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
  }

  if (!fs.existsSync(LOCAL_FILE)) {
    console.error('File not found:', LOCAL_FILE);
    process.exit(1);
  }

  const body = fs.readFileSync(LOCAL_FILE);
  const sizeMB = (body.length / 1e6).toFixed(1);
  console.log(`Uploading ${KEY_NAME} (${sizeMB} MB)...`);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30 * 60 * 1000); // 30 min timeout

  try {
    const res = await fetch(`${SUPABASE_URL}/storage/v1/object/media/${KEY_NAME}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${KEY}`,
        'Content-Type': 'video/mp4',
        'x-upsert': 'true',
      },
      body,
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`${res.status} ${KEY_NAME}: ${await res.text()}`);
    console.log('✓ Upload successful!');
  } finally {
    clearTimeout(timeout);
  }
}

main().catch(console.error);