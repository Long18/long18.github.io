import type { Locale } from '../i18n/messages';

const LOCALE_KEY = 'portfolio.locale';

/** Read the stored locale from localStorage, or return the default 'en'. */
export function readStoredLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const stored = localStorage.getItem(LOCALE_KEY);
    if (stored === 'en' || stored === 'vi') return stored;
  } catch {
    // private mode or localStorage unavailable
  }
  return 'en';
}

/** Write the locale to localStorage. */
export function writeStoredLocale(locale: Locale): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(LOCALE_KEY, locale);
  } catch {
    // private mode or localStorage unavailable
  }
}