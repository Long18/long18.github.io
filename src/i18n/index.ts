import en from './en.json';
import vi from './vi.json';

export type Locale = 'en' | 'vi';

const catalogs = { en, vi } as const;

export type I18nKey = keyof typeof en & keyof typeof vi;

export function resolveHudString(
  locale: Locale,
  key: string,
  enMap: Readonly<Record<string, string>>,
  viMap: Readonly<Record<string, string>>,
): string {
  if (locale === 'en') {
    return enMap[key] ?? key;
  }
  const translated = viMap[key];
  if (translated !== undefined && translated !== '') {
    return translated;
  }
  return enMap[key] ?? key;
}

export function t(locale: Locale, key: I18nKey): string {
  return resolveHudString(locale, key, catalogs.en, catalogs.vi);
}