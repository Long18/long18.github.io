import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  CONSENT_SCHEMA,
  CONSENT_STORAGE_KEY,
  MARKETING_ATTRIBUTION_KEYS,
  buildConsentState,
  consentAllows,
  parseConsentState,
  readConsent,
  saveConsentAll,
  subscribeConsent,
  writeConsent,
} from '../../src/analytics/consent-store';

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

describe('consent-store', () => {
  it('rejects stale schema versions', () => {
    expect(
      parseConsentState({
        schema: 0,
        timestamp: 't',
        preferences: true,
        experience: false,
        marketing: false,
      }),
    ).toBeNull();
  });

  it('persists categories and notifies subscribers', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    const spy = vi.fn();
    const unsub = subscribeConsent(spy);
    const state = writeConsent({
      preferences: true,
      experience: false,
      marketing: true,
    });
    expect(state?.schema).toBe(CONSENT_SCHEMA);
    expect(readConsent()).toEqual(state);
    expect(consentAllows('experience')).toBe(false);
    expect(consentAllows('preferences')).toBe(true);
    expect(spy).toHaveBeenCalled();
    unsub();
  });

  it('clears marketing attribution when marketing is turned off', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    for (const key of MARKETING_ATTRIBUTION_KEYS) {
      localStorage.setItem(key, '{}');
    }
    writeConsent({
      preferences: false,
      experience: true,
      marketing: false,
    });
    for (const key of MARKETING_ATTRIBUTION_KEYS) {
      expect(localStorage.getItem(key)).toBeNull();
    }
  });

  it('returns null when storage throws', () => {
    const get = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('blocked');
    });
    vi.stubGlobal('localStorage', localStorageStub);
    expect(readConsent()).toBeNull();
    get.mockRestore();
  });

  it('saveConsentAll writes every category', () => {
    vi.stubGlobal('localStorage', localStorageStub);
    saveConsentAll(false);
    const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
    expect(raw).toBeTruthy();
    const parsed = JSON.parse(raw!);
    expect(parsed.preferences).toBe(false);
    expect(buildConsentState(parsed).timestamp).toBe(parsed.timestamp);
  });
});