import { existsSync } from 'node:fs';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const dist = join(root, 'dist');

const archiveIndexPaths = [
  'archive/v1/index.html',
  'archive/v2/index.html',
  'archive/v3/index.html',
  'v1.0/index.html',
  'v2.0/index.html',
];

function main() {
  for (const rel of archiveIndexPaths) {
    const filePath = join(dist, rel);
    if (!existsSync(filePath)) {
      throw new Error(`check-archive: missing ${rel} in dist`);
    }
  }
  console.log(`check-archive: ${archiveIndexPaths.length} paths ok`);
}

try {
  main();
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}