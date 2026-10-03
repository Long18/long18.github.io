import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function escapeHtml(text) {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function distFileForPath(path) {
  if (path === '/') {
    return join(root, 'dist', 'index.html');
  }
  const trimmed = path.replace(/^\//, '').replace(/\/$/, '');
  return join(root, 'dist', trimmed, 'index.html');
}

const FIRST_PAINT_BLOCK =
  /<div id="fp-backdrop"[\s\S]*?<\/div>\s*(?=<div id="root")/;

function stripFirstPaint(html) {
  return html.replace(FIRST_PAINT_BLOCK, '');
}

function applyTemplate(
  template,
  {
    lang,
    title,
    description,
    canonical,
    alternates,
    routeId,
    html,
    jsonLd,
    openGraph,
    themeColor,
    robots,
  },
) {
  let out = template.replace(/<html lang="[^"]*">/, `<html lang="${lang}">`);
  out = out.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`);
  out = out.replace(/\s*<meta name="description"[^>]*>/g, '');
  out = out.replace(/\s*<link rel="canonical"[^>]*>/g, '');
  out = out.replace(/\s*<link rel="alternate" hreflang="[^"]*"[^>]*>/g, '');
  out = out.replace(/\s*<meta property="og:[^"]*"[^>]*>/g, '');
  out = out.replace(/\s*<meta name="theme-color"[^>]*>/g, '');
  out = out.replace(/\s*<meta name="robots"[^>]*>/g, '');
  out = out.replace(/\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');

  const jsonLdScripts = jsonLd
    .map(
      (block) =>
        `    <script type="application/ld+json">${JSON.stringify(block)}</script>`,
    )
    .join('\n');

  const headBlock = [
    `<meta name="description" content="${escapeHtml(description)}" />`,
    robots ? `<meta name="robots" content="${escapeHtml(robots)}" />` : '',
    `<meta name="theme-color" content="${escapeHtml(themeColor)}" />`,
    `<meta property="og:title" content="${escapeHtml(openGraph.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(openGraph.description)}" />`,
    `<meta property="og:url" content="${escapeHtml(openGraph.url)}" />`,
    `<meta property="og:locale" content="${escapeHtml(openGraph.locale)}" />`,
    `<meta property="og:type" content="${escapeHtml(openGraph.type)}" />`,
    `<meta property="og:image" content="${escapeHtml(openGraph.image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(openGraph.imageAlt)}" />`,
    `<link rel="canonical" href="${canonical}" />`,
    ...alternates.map(
      ({ hreflang, href }) =>
        `<link rel="alternate" hreflang="${hreflang}" href="${href}" />`,
    ),
    jsonLdScripts,
  ]
    .filter(Boolean)
    .map((line) => (line.startsWith('    ') ? line : `    ${line}`))
    .join('\n');

  out = out.replace('</head>', `${headBlock}\n  </head>`);
  out = out.replace(
    /<div id="root"[^>]*><\/div>/,
    `<div id="root" data-plain="${routeId}">${html}</div>`,
  );
  return out;
}

async function main() {
  const templatePath = join(root, 'dist', 'index.html');
  const template = stripFirstPaint(await readFile(templatePath, 'utf8'));

  const vite = await createServer({
    configFile: join(root, 'vite.config.ts'),
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const { loadSnapshot } = await vite.ssrLoadModule(
      '/src/content/snapshot/load-snapshot.ts',
    );
    const { listPages, alternatePath } = await vite.ssrLoadModule(
      '/src/plain/plain-page-list.ts',
    );
    const { renderPage } = await vite.ssrLoadModule(
      '/src/plain/plain-page-render.ts',
    );
    const { SITE_ORIGIN } = await vite.ssrLoadModule(
      '/src/plain/seo/site-origin.ts',
    );
    const { sitemapXmlForPages } = await vite.ssrLoadModule(
      '/src/plain/seo/sitemap-xml.ts',
    );
    const { robotsTxt } = await vite.ssrLoadModule('/src/plain/seo/robots-txt.ts');
    const { llmsTxt } = await vite.ssrLoadModule('/src/plain/seo/llms-txt.ts');
    const { PLAIN_THEME_COLOR } = await vite.ssrLoadModule(
      '/src/plain/seo/plain-theme-color.ts',
    );

    const snapshotEn = loadSnapshot('en');
    const pages = listPages(snapshotEn);

    for (const page of pages) {
      const snapshot = loadSnapshot(page.locale);
      const { html, title, description, robots, jsonLd, openGraph } = renderPage(
        page,
        snapshot,
      );
      const otherPath = alternatePath(page);
      const enPath = page.locale === 'en' ? page.path : otherPath;
      const viPath = page.locale === 'vi' ? page.path : otherPath;
      const doc = applyTemplate(template, {
        lang: page.locale,
        title,
        description,
        canonical: `${SITE_ORIGIN}${page.path}`,
        alternates: [
          { hreflang: 'en', href: `${SITE_ORIGIN}${enPath}` },
          { hreflang: 'vi', href: `${SITE_ORIGIN}${viPath}` },
          { hreflang: 'x-default', href: `${SITE_ORIGIN}${enPath}` },
        ],
        routeId: page.routeId,
        html,
        jsonLd,
        openGraph,
        themeColor: PLAIN_THEME_COLOR,
        robots,
      });

      const outPath = distFileForPath(page.path);
      await mkdir(dirname(outPath), { recursive: true });
      await writeFile(outPath, doc);
    }

    const distRoot = join(root, 'dist');
    await writeFile(
      join(distRoot, 'sitemap.xml'),
      sitemapXmlForPages(pages, SITE_ORIGIN, alternatePath),
    );
    await writeFile(join(distRoot, 'robots.txt'), robotsTxt(SITE_ORIGIN));
    await writeFile(join(distRoot, 'llms.txt'), llmsTxt(snapshotEn));

    console.log(`prerender: ${pages.length} pages`);
  } catch (error) {
    console.error(error);
    process.exitCode = 1;
  } finally {
    await vite.close();
  }
}

await main();