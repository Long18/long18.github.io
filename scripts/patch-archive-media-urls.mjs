#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const MAP = path.join(ROOT, 'scripts/data/portfolio-v4-url-map.json');
const ARCHIVE = path.join(ROOT, 'public/archive');

const { urlMap } = JSON.parse(fs.readFileSync(MAP, 'utf8'));
const pairs = [
  ...Object.entries(urlMap.byLegacyPath ?? {}),
  ...Object.entries(urlMap.byLegacyStorageUrl ?? {}),
  ...Object.entries(urlMap.byGithubUrl ?? {}),
].sort((a, b) => b[0].length - a[0].length);

function walk(dir, files = []) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    if (fs.statSync(p).isDirectory()) walk(p, files);
    else if (/\.(html|css|js)$/i.test(name)) files.push(p);
  }
  return files;
}

let count = 0;
for (const file of walk(ARCHIVE)) {
  let src = fs.readFileSync(file, 'utf8');
  let next = src;
  for (const [from, to] of pairs) next = next.split(from).join(to);
  if (next !== src) {
    fs.writeFileSync(file, next);
    count += 1;
  }
}
console.log('patched archive files', count);