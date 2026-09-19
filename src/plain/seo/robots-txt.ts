import { SITE_ORIGIN } from './site-origin';

export function robotsTxt(origin: string = SITE_ORIGIN): string {
  return `User-agent: *
Allow: /
Disallow: /admin
Disallow: /archive

Sitemap: ${origin}/sitemap.xml
`;
}