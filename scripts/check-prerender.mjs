import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { createServer } from 'vite';

const root = join(import.meta.dirname, '..');

function distFileForPath(path) {
  if (path === '/') {
    return join(root, 'dist', 'index.html');
  }
  const trimmed = path.replace(/^\//, '').replace(/\/$/, '');
  return join(root, 'dist', trimmed, 'index.html');
}

function assertPage(filePath, { lang, routeId }) {
  const html = readFileSync(filePath, 'utf8');
  const h1Count = (html.match(/<h1\b/g) ?? []).length;
  if (h1Count !== 1) {
    throw new Error(`check-prerender: expected one h1 in ${filePath}, got ${h1Count}`);
  }
  if (!html.includes(`<html lang="${lang}">`)) {
    throw new Error(`check-prerender: wrong lang in ${filePath}`);
  }
  if (!html.includes('rel="canonical"')) {
    throw new Error(`check-prerender: missing canonical in ${filePath}`);
  }
  if (html.includes('id="fp-backdrop__counter"')) {
    throw new Error(`check-prerender: first-paint counter in ${filePath}`);
  }
  const hreflangCount = (html.match(/rel="alternate" hreflang="/g) ?? []).length;
  if (hreflangCount < 3) {
    throw new Error(`check-prerender: expected hreflang links in ${filePath}`);
  }
  const rootMatch = html.match(/<div id="root"[^>]*data-plain="([^"]+)"[^>]*>/);
  if (!rootMatch || rootMatch[1] !== routeId || !html.includes('id="main"')) {
    throw new Error(`check-prerender: empty or missing #root in ${filePath}`);
  }

  const jsonLdScripts = html.match(
    /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g,
  );
  for (const tag of jsonLdScripts ?? []) {
    const body = tag
      .replace(/^<script type="application\/ld\+json">/, '')
      .replace(/<\/script>$/, '');
    JSON.parse(body);
  }

  const expectsJsonLd =
    routeId === 'home' || routeId === 'about' || routeId === 'project';
  if (expectsJsonLd && !jsonLdScripts?.length) {
    throw new Error(`check-prerender: missing JSON-LD in ${filePath}`);
  }
}

function assertDistSeoFiles(distRoot) {
  for (const name of ['sitemap.xml', 'robots.txt', 'llms.txt']) {
    const filePath = join(distRoot, name);
    if (!existsSync(filePath)) {
      throw new Error(`check-prerender: missing ${name}`);
    }
  }
}

async function main() {
  const vite = await createServer({
    configFile: join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const { loadSnapshot } = await vite.ssrLoadModule(
      '/src/content/snapshot/load-snapshot.ts',
    );
    const { listPages } = await vite.ssrLoadModule('/src/plain/plain-page-list.ts');
    const pages = listPages(loadSnapshot('en'));
    assertDistSeoFiles(join(root, 'dist'));

    for (const page of pages) {
      assertPage(distFileForPath(page.path), {
        lang: page.locale,
        routeId: page.routeId,
      });
    }

    console.log(`check-prerender: ${pages.length} pages ok`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await vite.close();
  }
}

await main();