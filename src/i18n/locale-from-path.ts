import type { Locale } from './index';

function ensureTrailingSlash(pathname: string): string {
  if (pathname === '/' || pathname === '/vi/') {
    return pathname;
  }
  return pathname.endsWith('/') ? pathname : `${pathname}/`;
}

function stripViPrefix(pathname: string): string {
  if (pathname === '/vi') {
    return '/';
  }
  if (pathname.startsWith('/vi/')) {
    const rest = pathname.slice(3);
    return rest === '' ? '/' : rest.startsWith('/') ? rest : `/${rest}`;
  }
  return pathname;
}

export function localeFromPath(pathname: string): Locale {
  if (pathname === '/vi' || pathname.startsWith('/vi/')) {
    return 'vi';
  }
  return 'en';
}

export function pathForLocale(pathname: string, locale: Locale): string {
  const rest = stripViPrefix(pathname);
  if (locale === 'vi') {
    if (rest === '/') {
      return '/vi/';
    }
    const segment = rest.startsWith('/') ? rest : `/${rest}`;
    return ensureTrailingSlash(`/vi${segment}`);
  }
  return ensureTrailingSlash(rest === '/vi' ? '/' : rest);
}