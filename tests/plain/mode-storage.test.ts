import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  readStoredMode,
  writeStoredMode,
} from '../../src/plain/mode/mode-storage';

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

describe('mode storage', () => {
  it('reads and writes portfolio.mode', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    expect(readStoredMode()).toBe(null);
    writeStoredMode('plain');
    expect(readStoredMode()).toBe('plain');
    writeStoredMode('experience');
    expect(readStoredMode()).toBe('experience');
  });

  it('ignores invalid stored values', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    storage.set('portfolio.mode', 'invalid');
    expect(readStoredMode()).toBe(null);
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
    expect(readStoredMode()).toBe(null);
    expect(() => writeStoredMode('plain')).not.toThrow();
  });
});