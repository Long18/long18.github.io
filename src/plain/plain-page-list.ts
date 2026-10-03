import type { ContentSnapshot } from '../content/snapshot/build-snapshot';
import type { Locale } from '../i18n';
import { routePath, type PlainRouteId } from './routes';

export type PlainPage = {
  routeId: PlainRouteId;
  locale: Locale;
  path: string;
  slug?: string;
};

const STATIC_ROUTE_IDS: PlainRouteId[] = [
  'home',
  'about',
  'projects',
  'contact',
  'versions',
  'sign-in',
  'me',
];

const LOCALES: Locale[] = ['en', 'vi'];

export function listPages(snapshotEn: ContentSnapshot): PlainPage[] {
  const slugs = snapshotEn.projects
    .filter((project) => project.published)
    .map((project) => project.slug);
  const pages: PlainPage[] = [];

  for (const locale of LOCALES) {
    for (const routeId of STATIC_ROUTE_IDS) {
      pages.push({
        routeId,
        locale,
        path: routePath(routeId, locale),
      });
    }
    for (const slug of slugs) {
      pages.push({
        routeId: 'project',
        locale,
        path: routePath('project', locale, slug),
        slug,
      });
    }
  }

  return pages;
}

export function alternatePath(page: PlainPage): string {
  const otherLocale: Locale = page.locale === 'en' ? 'vi' : 'en';
  return routePath(page.routeId, otherLocale, page.slug);
}