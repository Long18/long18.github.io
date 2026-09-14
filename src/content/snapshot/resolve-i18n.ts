import type { I18nOptionalText, I18nText } from '../schema';

export type SnapshotLocale = 'en' | 'vi';

export function resolveI18n(
  text: I18nText | I18nOptionalText,
  locale: SnapshotLocale,
): string {
  if (locale === 'en') {
    return text.en;
  }
  const vi = text.vi;
  if (vi !== undefined && vi !== '') {
    return vi;
  }
  return text.en;
}