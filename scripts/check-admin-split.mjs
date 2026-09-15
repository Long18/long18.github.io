import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const manifestPath = join(root, 'dist', '.vite', 'manifest.json');

const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const entry = Object.values(manifest).find((chunk) => chunk.isEntry);

if (!entry) {
  console.error('check-admin-split: no entry chunk in manifest');
  process.exit(1);
}

const forbidden = /@refinedev|@supabase\/supabase-js|supabase-js/gi;
const seen = new Set();
const queue = [entry.file];

while (queue.length > 0) {
  const file = queue.shift();
  if (seen.has(file)) {
    continue;
  }
  seen.add(file);

  const chunk = Object.values(manifest).find((item) => item.file === file);
  const diskPath = join(root, 'dist', file);
  const source = readFileSync(diskPath, 'utf8');

  if (forbidden.test(source)) {
    console.error(
      `check-admin-split: public entry graph includes admin marker in ${file}`,
    );
    process.exit(1);
  }

  if (chunk?.imports) {
    for (const key of chunk.imports) {
      const imported = manifest[key];
      if (imported?.file) {
        queue.push(imported.file);
      }
    }
  }
}

console.log('check-admin-split: entry chunk is free of refine/supabase markers');