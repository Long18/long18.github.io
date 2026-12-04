#!/usr/bin/env node
// Prints each seed batch path in order for MCP execute_sql (owner/agent apply one file per call).
// Optional: pnpm db:seed-payloads writes payload-NN.json next to each batch for MCP copy/paste.
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'supabase', '.seed-batches');

if (!existsSync(dir)) {
  console.error('Run pnpm db:split-seed-remote first.');
  process.exit(1);
}

const files = readdirSync(dir)
  .filter((name) => /^batch-\d+\.sql$/.test(name))
  .sort();

for (const name of files) {
  console.log(join(dir, name));
}