#!/usr/bin/env node
// Prints the ordered remote migration plan for the personal Supabase project.
// Owner use: review paths, then `pnpm db:push-remote` or paste each file in Dashboard SQL.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const dir = join(root, 'supabase', 'migrations');

const files = readdirSync(dir)
  .filter((name) => name.endsWith('.sql'))
  .sort();

console.log('M3 remote migrations (apply in this order):\n');
let total = 0;
for (const name of files) {
  const path = join(dir, name);
  const bytes = readFileSync(path, 'utf8').length;
  total += bytes;
  console.log(`  ${name}  (${bytes} bytes)`);
  console.log(`    ${path}\n`);
}
console.log(`Total SQL: ${total} bytes (under Supabase MCP 1 MB limit per call).`);
console.log('\nPreferred: pnpm db:push-remote after personal `supabase login` + link.');
console.log('Fallback: Dashboard → SQL → run each file contents in order above.');
console.log('After schema: run seed via `supabase db push` (includes seed) or load seed.sql manually.');