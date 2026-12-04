#!/usr/bin/env node
// Splits supabase/seed.sql into MCP-friendly batches (~12 KiB) for execute_sql on remote.
// Owner: run each batch in order via Dashboard SQL or Supabase MCP execute_sql.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const seedPath = join(root, 'supabase', 'seed.sql');
const outDir = join(root, 'supabase', '.seed-batches');

const sql = readFileSync(seedPath, 'utf8').replace(/^--[^\n]*\n/, '');
const parts = [];
let cur = [];
const flush = () => {
  const text = cur.join('\n').trim();
  if (text) parts.push(text);
  cur = [];
};
for (const line of sql.split('\n')) {
  if (/^INSERT INTO /.test(line) && cur.length) flush();
  if (/^COMMIT;/.test(line)) {
    cur.push(line);
    flush();
    continue;
  }
  cur.push(line);
}
flush();

mkdirSync(outDir, { recursive: true });
const batches = [];
let batch = [];
let size = 0;
const maxBytes = 8_000;
for (const part of parts) {
  batch.push(part);
  size += part.length;
  if (size >= maxBytes) {
    batches.push(batch.join('\n\n'));
    batch = [];
    size = 0;
  }
}
if (batch.length) batches.push(batch.join('\n\n'));

batches.forEach((text, i) => {
  const name = `batch-${String(i).padStart(2, '0')}.sql`;
  const path = join(outDir, name);
  writeFileSync(path, `${text}\n`, 'utf8');
  console.log(`${name}  (${text.length} bytes)\n  ${path}`);
});

console.log(`\n${batches.length} batch(es). Apply in numeric order; do not skip batch-00 (BEGIN).`);
console.log('Preferred: personal CLI `pnpm db:push-remote` (applies seed after migrations).');