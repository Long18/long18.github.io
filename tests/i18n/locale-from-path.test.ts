import { describe, expect, it } from 'vitest';

import {
  localeFromPath,
  pathForLocale,
} from '../../src/i18n/locale-from-path';

describe('localeFromPath', () => {
  it('maps /vi and /vi/... to vi', () => {
    expect(localeFromPath('/vi')).toBe('vi');
    expect(localeFromPath('/vi/')).toBe('vi');
    expect(localeFromPath('/vi/about/')).toBe('vi');
    expect(localeFromPath('/vi/projects/demo/')).toBe('vi');
  });

  it('maps everything else to en', () => {
    expect(localeFromPath('/')).toBe('en');
    expect(localeFromPath('/about/')).toBe('en');
    expect(localeFromPath('/projects/demo/')).toBe('en');
  });
});

describe('pathForLocale', () => {
  it('adds /vi prefix for Vietnamese', () => {
    expect(pathForLocale('/', 'vi')).toBe('/vi/');
    expect(pathForLocale('/about/', 'vi')).toBe('/vi/about/');
    expect(pathForLocale('/projects/slug/', 'vi')).toBe('/vi/projects/slug/');
  });

  it('strips /vi prefix for English', () => {
    expect(pathForLocale('/vi/', 'en')).toBe('/');
    expect(pathForLocale('/vi', 'en')).toBe('/');
    expect(pathForLocale('/vi/about/', 'en')).toBe('/about/');
  });

  it('keeps a trailing slash on non-root paths', () => {
    expect(pathForLocale('/about', 'vi')).toBe('/vi/about/');
    expect(pathForLocale('/vi/about', 'en')).toBe('/about/');
  });
});