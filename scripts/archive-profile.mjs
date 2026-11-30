// Post-build: writes the snapshot's profile values into the dist copies of the archived sites (D46).
// public/archive/** is never edited.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { archiveFiles, loadSnapshotProfile } from './lib/archive-files.mjs';
import { archiveReplacements } from './lib/archive-profile-map.mjs';
import { substituteArchive } from './lib/archive-substitute.mjs';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');

async function main() {
  const replacements = archiveReplacements(await loadSnapshotProfile(root));
  let files = 0;
  let values = 0;
  for (const { rel, kind } of archiveFiles(dist)) {
    const path = join(dist, rel);
    const { text, count } = substituteArchive(readFileSync(path, 'utf8'), kind, replacements);
    if (count === 0) continue;
    writeFileSync(path, text);
    files += 1;
    values += count;
  }
  console.log(`archive-profile: ${values} values in ${files} files`);
}

try {
  await main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
