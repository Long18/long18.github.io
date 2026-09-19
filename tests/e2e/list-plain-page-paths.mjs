import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const distRoot = join(dirname(fileURLToPath(import.meta.url)), '../../dist');
const excludeSegments = new Set(['archive', 'v1.0', 'v2.0', 'admin']);

function walkIndexHtml(dir, base = dir) {
  const entries = readdirSync(dir, { withFileTypes: true });
  const paths = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    const rel = relative(base, full);
    const parts = rel.split(/[/\\]/);
    if (parts.some((part) => excludeSegments.has(part))) {
      continue;
    }
    if (entry.isDirectory()) {
      paths.push(...walkIndexHtml(full, base));
    } else if (entry.isFile() && entry.name === 'index.html') {
      paths.push(full);
    }
  }
  return paths;
}

function pathFromDistFile(filePath) {
  const rel = relative(distRoot, filePath).replace(/\\/g, '/');
  if (rel === 'index.html') {
    return '/';
  }
  const dir = rel.replace(/\/index\.html$/, '');
  return `/${dir}/`;
}

function pathsFromSitemap() {
  const sitemapPath = join(distRoot, 'sitemap.xml');
  if (!existsSync(sitemapPath)) {
    return null;
  }
  const xml = readFileSync(sitemapPath, 'utf8');
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1] ?? '');
  const paths = locs
    .map((loc) => {
      try {
        return new URL(loc).pathname;
      } catch {
        return null;
      }
    })
    .filter((p) => p !== null);
  return paths.length > 0 ? paths : null;
}

export function listPlainPagePaths() {
  if (!existsSync(distRoot)) {
    return [];
  }
  const fromSitemap = pathsFromSitemap();
  if (fromSitemap) {
    return fromSitemap;
  }
  const files = walkIndexHtml(distRoot);
  return files.map(pathFromDistFile).sort();
}