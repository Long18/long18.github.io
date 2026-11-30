import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { archiveFiles, loadSnapshotProfile } from './lib/archive-files.mjs';
import { archiveReplacements } from './lib/archive-profile-map.mjs';
import { substituteArchive } from './lib/archive-substitute.mjs';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');

const archiveIndexPaths = [
  'archive/v1/index.html',
  'archive/v2/index.html',
  'archive/v3/index.html',
  'v1.0/index.html',
  'v2.0/index.html',
];

// Every archive file in dist must equal its public/ source with the snapshot's profile values written in (D46).
async function checkProfileValues() {
  const replacements = archiveReplacements(await loadSnapshotProfile(root));
  const files = archiveFiles(join(root, 'public'));
  const stale = files.filter(({ rel, kind }) => {
    const built = join(dist, rel);
    const expected = substituteArchive(readFileSync(join(root, 'public', rel), 'utf8'), kind, replacements).text;
    return !existsSync(built) || readFileSync(built, 'utf8') !== expected;
  });
  if (stale.length > 0) {
    throw new Error(`check-archive: profile values differ from the snapshot in ${stale.map((f) => f.rel).join(', ')}`);
  }
  return files.length;
}

async function main() {
  for (const rel of archiveIndexPaths) {
    const filePath = join(dist, rel);
    if (!existsSync(filePath)) {
      throw new Error(`check-archive: missing ${rel} in dist`);
    }
  }
  const checked = await checkProfileValues();
  console.log(`check-archive: ${archiveIndexPaths.length} paths ok, ${checked} files carry the snapshot profile`);
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
