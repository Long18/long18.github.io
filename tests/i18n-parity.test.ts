import { describe, expect, it } from 'vitest';

import en from '../src/i18n/en.json';
import vi from '../src/i18n/vi.json';
import { resolveHudString, t, type I18nKey } from '../src/i18n/index';

function sortedKeys(record: Record<string, string>): I18nKey[] {
  return (Object.keys(record) as I18nKey[]).sort();
}

describe('HUD i18n catalogs', () => {
  it('en and vi share the same key set', () => {
    expect(sortedKeys(vi)).toEqual(sortedKeys(en));
  });

  it('has no empty values in either locale', () => {
    for (const key of sortedKeys(en)) {
      expect(en[key].trim(), key).not.toBe('');
      expect(vi[key].trim(), key).not.toBe('');
    }
  });
});

describe('t', () => {
  it('returns English strings for locale en', () => {
    expect(t('en', 'hud.hint.scroll')).toBe('Scroll');
  });

  it('returns Vietnamese strings for locale vi', () => {
    expect(t('vi', 'hud.dock.cta')).toBe('Liên hệ');
  });

  it('falls back to English when a Vietnamese key is missing', () => {
    const partialVi: Record<string, string> = {};
    expect(resolveHudString('vi', 'hud.hint.scroll', en, partialVi)).toBe(
      'Scroll',
    );
  });
});