#!/usr/bin/env node
/** Rewrite /assets/... paths in supabase/seed.sql to public Storage URLs (portfolio/v4 mirror). */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SEED = path.join(ROOT, 'supabase/seed.sql');
const BASE =
  'https://puoxwtvjchihwjgnstpg.supabase.co/storage/v1/object/public/media/portfolio/v4';

const src = fs.readFileSync(SEED, 'utf8');
/** No local file yet — keep git-relative path until resume is uploaded. */
const SKIP = new Set(['/assets/resume/William_Resume.pdf']);

const out = src.replaceAll(/'(\/assets\/[^']+)'/g, (_m, assetPath) => {
  if (SKIP.has(assetPath)) return `'${assetPath}'`;
  // For v4 assets under /assets/v4/, strip /assets/v4/ to avoid double v4/ in URL
  const suffix = assetPath.startsWith('/assets/v4/')
    ? assetPath.replace(/^\/assets\/v4\//, '')
    : assetPath.replace(/^\/assets\//, '');
  const url = `${BASE}/${suffix}`;
  return `'${url}'`;
});
if (out === src) {
  console.log('no /assets/ paths changed');
  process.exit(0);
}
fs.writeFileSync(SEED, out);
const count = (src.match(/'\/assets\//g) ?? []).length;
console.log(`updated ${count} quoted /assets/ paths in supabase/seed.sql`);