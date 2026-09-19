import type { Locale } from './index';
import { pathForLocale } from './locale-from-path';

const STORAGE_KEY = 'portfolio.locale';

function isLocale(value: string | null): value is Locale {
  return value === 'en' || value === 'vi';
}

export function readStoredLocale(): Locale | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return isLocale(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeStoredLocale(locale: Locale): void {
  try {
    localStorage.setItem(STORAGE_KEY, locale);
  } catch {
    // localStorage may be unavailable or full
  }
}

export function replaceUrlForLocale(
  locale: Locale,
  pathname: string,
  search: string,
): void {
  writeStoredLocale(locale);
  try {
    const next = `${pathForLocale(pathname, locale)}${search}`;
    history.replaceState(null, '', next);
    document.documentElement.lang = locale;
  } catch {
    // history or document may be unavailable in non-browser contexts
  }
}