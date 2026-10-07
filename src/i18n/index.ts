import { translate, type Locale, type MessageKey } from './messages';

export type { Locale };

const extra: Record<string, Record<Locale, string>> = {
  'scene.touch.label': { en: 'Drag to turn', vi: 'Kéo để xoay' },
};

export function t(locale: Locale, key: string): string {
  const row = extra[key];
  if (row) return row[locale];
  return translate(locale, key as MessageKey);
}
