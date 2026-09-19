import type { Locale } from './index';
import { localeFromPath, pathForLocale } from './locale-from-path';

export type InitialLocaleInput = {
  pathname: string;
  stored: Locale | null;
  browserLanguage: string;
};

export type InitialLocaleResult = {
  locale: Locale;
  redirectPath: string | null;
};

export function initialLocale({
  pathname,
  stored,
  browserLanguage,
}: InitialLocaleInput): InitialLocaleResult {
  const pathLocale = localeFromPath(pathname);

  if (pathname === '/' && stored === null && browserLanguage.startsWith('vi')) {
    return { locale: 'vi', redirectPath: '/vi/' };
  }

  if (stored !== null && stored !== pathLocale) {
    return {
      locale: stored,
      redirectPath: pathForLocale(pathname, stored),
    };
  }

  return { locale: pathLocale, redirectPath: null };
}