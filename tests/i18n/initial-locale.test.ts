import { describe, expect, it } from 'vitest';

import { initialLocale } from '../../src/i18n/initial-locale';

describe('initialLocale', () => {
  it('redirects / to /vi/ when browser is Vietnamese and nothing stored', () => {
    expect(
      initialLocale({
        pathname: '/',
        stored: null,
        browserLanguage: 'vi-VN',
      }),
    ).toEqual({ locale: 'vi', redirectPath: '/vi/' });
  });

  it('keeps English on / when browser is not Vietnamese', () => {
    expect(
      initialLocale({
        pathname: '/',
        stored: null,
        browserLanguage: 'en-US',
      }),
    ).toEqual({ locale: 'en', redirectPath: null });
  });

  it('honors stored locale over the path', () => {
    expect(
      initialLocale({
        pathname: '/',
        stored: 'vi',
        browserLanguage: 'en-US',
      }),
    ).toEqual({ locale: 'vi', redirectPath: '/vi/' });
    expect(
      initialLocale({
        pathname: '/vi/about/',
        stored: 'en',
        browserLanguage: 'vi-VN',
      }),
    ).toEqual({ locale: 'en', redirectPath: '/about/' });
  });

  it('uses the path locale when stored matches', () => {
    expect(
      initialLocale({
        pathname: '/vi/',
        stored: 'vi',
        browserLanguage: 'en-US',
      }),
    ).toEqual({ locale: 'vi', redirectPath: null });
    expect(
      initialLocale({
        pathname: '/contact/',
        stored: 'en',
        browserLanguage: 'vi-VN',
      }),
    ).toEqual({ locale: 'en', redirectPath: null });
  });

  it('does not auto-redirect deep English paths for Vietnamese browsers', () => {
    expect(
      initialLocale({
        pathname: '/about/',
        stored: null,
        browserLanguage: 'vi-VN',
      }),
    ).toEqual({ locale: 'en', redirectPath: null });
  });
});