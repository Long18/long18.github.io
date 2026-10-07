import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('.', import.meta.url)));
const INDEX_HTML = resolve(ROOT, 'index.html');

const SKIP_PREFIXES = ['/src/', '/@', '/node_modules/', '/admin'];

function pathnameFromUrl(url) {
  return (url ?? '/').split('?')[0];
}

function shouldBypass(pathname) {
  if (SKIP_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return true;
  }
  return /\.[a-zA-Z0-9]+$/.test(pathname);
}

function isExperienceHome(pathname) {
  return pathname === '/' || pathname === '/vi' || pathname === '/vi/';
}

export function plainDevPlugin() {
  return {
    name: 'portfolio-plain-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          return next();
        }
        const pathname = pathnameFromUrl(req.url);
        if (shouldBypass(pathname) || isExperienceHome(pathname)) {
          return next();
        }

        try {
          const { findPlainPageByPath, buildPlainDocument } =
            await server.ssrLoadModule('/src/plain/plain-dev-respond.ts');
          const page = findPlainPageByPath(pathname);
          if (!page) {
            return next();
          }

          const raw = await readFile(INDEX_HTML, 'utf8');
          const template = await server.transformIndexHtml(
            req.url ?? pathname,
            raw,
          );
          const doc = buildPlainDocument(template, page);
          res.statusCode = 200;
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(doc);
        } catch (error) {
          next(error);
        }
      });
    },
  };
}