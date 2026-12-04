#!/usr/bin/env node
import { readdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'supabase', '.seed-batches');
const outDir = join(root, 'supabase', '.seed-batches');

if (!existsSync(dir)) {
  console.error('Run pnpm db:split-seed-remote first.');
  process.exit(1);
}

const files = readdirSync(dir)
  .filter((name) => /^batch-\d+\.sql$/.test(name))
  .sort();

for (const name of files) {
  const sql = readFileSync(join(dir, name), 'utf8');
  const idx = name.match(/batch-(\d+)\.sql/)?.[1] ?? '00';
  writeFileSync(join(outDir, `payload-${idx}.json`), JSON.stringify({ query: sql }));
  console.log(name, sql.length);
}