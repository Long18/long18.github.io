import type { Locale } from '../i18n';

export type PlainRouteId =
  | 'home'
  | 'about'
  | 'projects'
  | 'project'
  | 'contact'
  | 'versions'
  | 'sign-in'
  | 'me';

export type PlainRoute = {
  id: PlainRouteId;
  path: (locale: Locale, slug?: string) => string;
};

function withTrailingSlash(path: string): string {
  if (path === '/' || path === '/vi/') {
    return path;
  }
  return path.endsWith('/') ? path : `${path}/`;
}

export function localePath(locale: Locale, path: string): string {
  const normalized = path === '/' ? '/' : path.startsWith('/') ? path : `/${path}`;
  if (locale === 'vi') {
    if (normalized === '/') {
      return '/vi/';
    }
    return withTrailingSlash(`/vi${normalized}`);
  }
  return withTrailingSlash(normalized);
}

function projectPath(locale: Locale, slug?: string): string {
  const base = localePath(locale, '/projects');
  if (!slug) {
    return base;
  }
  return `${base}${slug}/`;
}

export const plainRoutes: readonly PlainRoute[] = [
  { id: 'home', path: (locale) => localePath(locale, '/') },
  { id: 'about', path: (locale) => localePath(locale, '/about') },
  { id: 'projects', path: (locale) => localePath(locale, '/projects') },
  { id: 'project', path: (locale, slug) => projectPath(locale, slug) },
  { id: 'contact', path: (locale) => localePath(locale, '/contact') },
  { id: 'versions', path: (locale) => localePath(locale, '/versions') },
  { id: 'sign-in', path: (locale) => localePath(locale, '/sign-in') },
  { id: 'me', path: (locale) => localePath(locale, '/me') },
] as const;

export function plainRouteRobots(id: PlainRouteId): string | undefined {
  return id === 'me' ? 'noindex' : undefined;
}

export const plainNavRouteIds: readonly PlainRouteId[] = [
  'home',
  'about',
  'projects',
  'contact',
  'versions',
] as const;

const routeById = new Map(plainRoutes.map((route) => [route.id, route]));

export function routePath(
  id: PlainRouteId,
  locale: Locale,
  slug?: string,
): string {
  const route = routeById.get(id);
  if (route === undefined) {
    throw new Error(`Unknown plain route: ${id}`);
  }
  return route.path(locale, slug);
}

export function navLabelKey(
  id: PlainRouteId,
): `plain.nav.${'home' | 'about' | 'projects' | 'contact' | 'versions'}` {
  return `plain.nav.${id}` as `plain.nav.${'home' | 'about' | 'projects' | 'contact' | 'versions'}`;
}