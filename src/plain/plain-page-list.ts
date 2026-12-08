import type { ContentSnapshot } from '../content/snapshot/snapshot-types';

export type PlainRouteId = 'about' | 'projects' | 'project' | 'versions' | 'sign-in' | 'me' | 'privacy';

export type PlainPage = {
  path: string;
  locale: 'en' | 'vi';
  routeId: PlainRouteId;
  slug?: string;
};

export function listPages(snapshot: ContentSnapshot): PlainPage[] {
  const published = snapshot.projects.filter((project) => project.published);
  const pages: PlainPage[] = [];
  for (const locale of ['en', 'vi'] as const) {
    const prefix = locale === 'vi' ? '/vi' : '';
    pages.push({ path: `${prefix}/about/`, locale, routeId: 'about' });
    pages.push({ path: `${prefix}/projects/`, locale, routeId: 'projects' });
    for (const project of published) {
      pages.push({
        path: `${prefix}/projects/${project.slug}/`,
        locale,
        routeId: 'project',
        slug: project.slug,
      });
    }
    pages.push({ path: `${prefix}/versions/`, locale, routeId: 'versions' });
    pages.push({ path: `${prefix}/sign-in/`, locale, routeId: 'sign-in' });
    pages.push({ path: `${prefix}/me/`, locale, routeId: 'me' });
    pages.push({ path: `${prefix}/privacy/`, locale, routeId: 'privacy' });
  }
  return pages;
}

export function alternatePath(page: PlainPage): string {
  if (page.locale === 'en') return `/vi${page.path}`;
  return page.path.replace(/^\/vi/, '') || '/';
}

export function matchPlainPage(pathname: string, snapshot: ContentSnapshot): PlainPage | null {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`;
  return listPages(snapshot).find((page) => page.path === path) ?? null;
}
