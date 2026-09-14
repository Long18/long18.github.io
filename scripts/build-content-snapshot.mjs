import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

async function main() {
  const vite = await createServer({
    configFile: join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const url = process.env.VITE_SUPABASE_URL;
    const anonKey = process.env.VITE_SUPABASE_ANON_KEY;
    let rows;
    if (url && anonKey) {
      const { fetchRows } = await vite.ssrLoadModule(
        '/src/content/snapshot/fetch-rows.ts',
      );
      rows = await fetchRows(url, anonKey);
      console.log('content:snapshot source=supabase');
    } else {
      const { snapshotFixture } = await vite.ssrLoadModule(
        '/src/content/snapshot/fixture.ts',
      );
      rows = snapshotFixture;
      console.log('content:snapshot source=fixture');
    }

    const { buildSnapshot } = await vite.ssrLoadModule(
      '/src/content/snapshot/build-snapshot.ts',
    );
    const outDir = join(root, 'src/content/snapshot/generated');
    await mkdir(outDir, { recursive: true });

    for (const locale of ['en', 'vi']) {
      const snapshot = buildSnapshot(rows, locale);
      const path = join(outDir, `${locale}.json`);
      await writeFile(path, `${JSON.stringify(snapshot, null, 2)}\n`);
    }
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await vite.close();
  }
}

await main();