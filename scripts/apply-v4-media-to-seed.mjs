#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEED = path.join(ROOT, 'supabase/seed.sql');
const MAP = path.join(ROOT, 'scripts/data/portfolio-v4-url-map.json');

const { urlMap } = JSON.parse(fs.readFileSync(MAP, 'utf8'));
let seed = fs.readFileSync(SEED, 'utf8');

const replacements = [
  ...Object.entries(urlMap.byLegacyPath ?? {}),
  ...Object.entries(urlMap.byLegacyStorageUrl ?? {}),
];

for (const [from, to] of replacements.sort((a, b) => b[0].length - a[0].length)) {
  seed = seed.split(from).join(to);
}

fs.writeFileSync(SEED, seed);
console.log('patched', SEED);