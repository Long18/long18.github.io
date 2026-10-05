import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import {
  findPageByPath,
  normalizePlainPathname,
} from '../../src/plain/plain-page-from-path';

describe('normalizePlainPathname', () => {
  it('adds trailing slash for project paths', () => {
    expect(normalizePlainPathname('/projects/amakara')).toBe(
      '/projects/amakara/',
    );
  });

  it('normalizes Vietnamese home', () => {
    expect(normalizePlainPathname('/vi')).toBe('/vi/');
  });
});

describe('findPageByPath', () => {
  const snapshot = buildSnapshot(snapshotFixture, 'en');

  it('resolves project detail', () => {
    const page = findPageByPath(snapshot, '/projects/live-app');
    expect(page?.routeId).toBe('project');
    expect(page?.slug).toBe('live-app');
  });

  it('resolves about without a manual trailing slash', () => {
    const page = findPageByPath(snapshot, '/about');
    expect(page?.routeId).toBe('about');
  });
});