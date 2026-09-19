import type { Locale } from '../../i18n';
import type { PlainRouteId } from '../routes';

type SitemapPage = {
  routeId: PlainRouteId;
  locale: Locale;
  path: string;
  slug?: string;
};

export type SitemapEntry = {
  loc: string;
  alternates: { hreflang: string; href: string }[];
};

function escapeXml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function buildSitemapEntries(
  pages: SitemapPage[],
  origin: string,
  alternatePath: (page: SitemapPage) => string,
): SitemapEntry[] {
  return pages.map((page) => {
    const otherPath = alternatePath(page);
    const enPath = page.locale === 'en' ? page.path : otherPath;
    const viPath = page.locale === 'vi' ? page.path : otherPath;
    return {
      loc: `${origin}${page.path}`,
      alternates: [
        { hreflang: 'en', href: `${origin}${enPath}` },
        { hreflang: 'vi', href: `${origin}${viPath}` },
        { hreflang: 'x-default', href: `${origin}${enPath}` },
      ],
    };
  });
}

export function sitemapXml(entries: SitemapEntry[]): string {
  const urlBlocks = entries
    .map((entry) => {
      const links = entry.alternates
        .map(
          (alt) =>
            `    <xhtml:link rel="alternate" hreflang="${escapeXml(alt.hreflang)}" href="${escapeXml(alt.href)}" />`,
        )
        .join('\n');
      return `  <url>\n    <loc>${escapeXml(entry.loc)}</loc>\n${links}\n  </url>`;
    })
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urlBlocks}\n</urlset>\n`;
}

export function sitemapXmlForPages(
  pages: SitemapPage[],
  origin: string,
  alternatePath: (page: SitemapPage) => string,
): string {
  return sitemapXml(buildSitemapEntries(pages, origin, alternatePath));
}