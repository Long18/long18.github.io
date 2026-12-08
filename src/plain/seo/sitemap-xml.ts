import type { PlainPage } from '../plain-page-list';
import { VISITOR_ROUTES } from './visitor-routes';

export function sitemapXmlForPages(
  pages: readonly PlainPage[],
  origin: string,
  alternatePath: (page: PlainPage) => string,
): string {
  const urls = pages
    .filter((page) => page.locale === 'en' && !VISITOR_ROUTES.has(page.routeId))
    .map((page) => {
      const loc = `${origin}${page.path}`;
      const vi = `${origin}${alternatePath(page)}`;
      return `<url><loc>${loc}</loc><xhtml:link rel="alternate" hreflang="en" href="${loc}"/><xhtml:link rel="alternate" hreflang="vi" href="${vi}"/></url>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>\n`;
}
