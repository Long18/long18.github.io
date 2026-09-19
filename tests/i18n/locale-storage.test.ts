import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  readStoredLocale,
  replaceUrlForLocale,
  writeStoredLocale,
} from '../../src/i18n/locale-storage';

const storage = new Map<string, string>();

const localStorageStub: Storage = {
  get length() {
    return storage.size;
  },
  clear() {
    storage.clear();
  },
  getItem(key: string) {
    return storage.get(key) ?? null;
  },
  key(index: number) {
    return [...storage.keys()][index] ?? null;
  },
  removeItem(key: string) {
    storage.delete(key);
  },
  setItem(key: string, value: string) {
    storage.set(key, value);
  },
};

afterEach(() => {
  storage.clear();
  vi.unstubAllGlobals();
});

describe('locale storage', () => {
  it('reads and writes portfolio.locale', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    expect(readStoredLocale()).toBe(null);
    writeStoredLocale('vi');
    expect(readStoredLocale()).toBe('vi');
    writeStoredLocale('en');
    expect(readStoredLocale()).toBe('en');
  });

  it('ignores invalid stored values', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    storage.set('portfolio.locale', 'fr');
    expect(readStoredLocale()).toBe(null);
  });

  it('survives throwing localStorage', () => {
    const throwing: Storage = {
      ...localStorageStub,
      getItem() {
        throw new Error('denied');
      },
      setItem() {
        throw new Error('denied');
      },
    };
    vi.stubGlobal('localStorage', throwing);
    expect(readStoredLocale()).toBe(null);
    expect(() => writeStoredLocale('en')).not.toThrow();
  });

  it('replaceUrlForLocale updates history, lang, and storage', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    const replaceState = vi.fn();
    vi.stubGlobal('history', { replaceState });
    vi.stubGlobal('document', { documentElement: { lang: 'en' } });
    replaceUrlForLocale('vi', '/about/', '?mode=1');
    expect(replaceState).toHaveBeenCalledWith(null, '', '/vi/about/?mode=1');
    expect(readStoredLocale()).toBe('vi');
    expect(document.documentElement.lang).toBe('vi');
  });
});