import { readdirSync } from 'node:fs';
import { extname, join, relative } from 'node:path';

import { createServer } from 'vite';

// Archive folders in public/ (and so in dist/). v1.0 and v2.0 are only redirects but are scanned too.
export const ARCHIVE_DIRS = ['archive', 'v1.0', 'v2.0'];

const KINDS = { '.html': 'html', '.js': 'js', '.txt': 'json', '.json': 'json' };

/** Every text file the substitution reads, as paths relative to `base`, with its kind. */
export function archiveFiles(base) {
  const out = [];
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) walk(path);
      else if (KINDS[extname(entry.name)]) out.push({ rel: relative(base, path), kind: KINDS[extname(entry.name)] });
    }
  };
  for (const dir of ARCHIVE_DIRS) walk(join(base, dir));
  return out;
}

/** The English profile of the content snapshot the build used (generated, or the fixture). */
export async function loadSnapshotProfile(root) {
  const vite = await createServer({
    configFile: join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
    logLevel: 'error',
  });
  try {
    const { loadSnapshot } = await vite.ssrLoadModule('/src/content/snapshot/load-snapshot.ts');
    return loadSnapshot('en').profile;
  } finally {
    await vite.close();
  }
}
