import { afterEach, describe, expect, it } from 'vitest';

import {
  captureAttributionFromUrl,
  clearStoredAttribution,
  getAttributionEventProperties,
} from '../../src/analytics/attribution';
import { registerConsentGate } from '../../src/analytics/track-consent-gate';

function storage(): Storage {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => map.delete(k),
    setItem: (k, v) => map.set(k, v),
  };
}

describe('attribution', () => {
  afterEach(() => {
    registerConsentGate({
      experienceAllowed: () => false,
      marketingAllowed: () => false,
      onConsentChange: () => () => {},
    });
  });

  it('stores first and last touch only with marketing consent', () => {
    const ls = storage();
    registerConsentGate({
      experienceAllowed: () => false,
      marketingAllowed: () => true,
      onConsentChange: () => () => {},
    });
    captureAttributionFromUrl({
      href: 'https://site.test/?utm_source=newsletter&utm_medium=email',
      referrer: 'https://google.com/',
      localStorage: ls,
    });
    const props = getAttributionEventProperties(ls);
    expect(props.first_utm_source).toBe('newsletter');
    expect(props.first_utm_medium).toBe('email');
  });

  it('keeps first touch and updates last touch for a new campaign', () => {
    const ls = storage();
    registerConsentGate({
      experienceAllowed: () => false,
      marketingAllowed: () => true,
      onConsentChange: () => () => {},
    });
    captureAttributionFromUrl({
      href: 'https://site.test/?utm_source=first',
      localStorage: ls,
    });
    captureAttributionFromUrl({
      href: 'https://site.test/?utm_source=second',
      localStorage: ls,
    });
    const props = getAttributionEventProperties(ls);
    expect(props.first_utm_source).toBe('first');
    expect(props.last_utm_source).toBe('second');
  });

  it('clears stored attribution', () => {
    const ls = storage();
    registerConsentGate({
      experienceAllowed: () => false,
      marketingAllowed: () => true,
      onConsentChange: () => () => {},
    });
    captureAttributionFromUrl({ href: 'https://site.test/?ref=a', localStorage: ls });
    clearStoredAttribution(ls);
    expect(getAttributionEventProperties(ls)).toEqual({});
  });
});