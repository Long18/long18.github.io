import { describe, expect, it } from 'vitest';

import { isProjectDetailPath, isSameDocumentNav } from '../../src/plain/use-project-flight';

describe('isProjectDetailPath', () => {
  it('matches a project page in either locale, with or without the slash', () => {
    expect(isProjectDetailPath('/projects/fair-pay/')).toBe(true);
    expect(isProjectDetailPath('/projects/fair-pay')).toBe(true);
    expect(isProjectDetailPath('/vi/projects/fair-pay/')).toBe(true);
  });

  it('leaves the list, other pages and nested paths alone', () => {
    expect(isProjectDetailPath('/projects/')).toBe(false);
    expect(isProjectDetailPath('/vi/projects/')).toBe(false);
    expect(isProjectDetailPath('/about/')).toBe(false);
    expect(isProjectDetailPath('/projects/a/b/')).toBe(false);
  });
});

describe('isSameDocumentNav', () => {
  const here = { pathname: '/projects/melody-connect/', search: '' };

  it('is true for Top and section hashes on the open project', () => {
    expect(isSameDocumentNav({ pathname: '/projects/melody-connect/', search: '' }, here)).toBe(true);
  });

  it('is false when opening another project', () => {
    expect(isSameDocumentNav({ pathname: '/projects/music-night/', search: '' }, here)).toBe(false);
  });

  it('respects the works query on the list', () => {
    const list = { pathname: '/projects/', search: '?layout=grid' };
    expect(isSameDocumentNav({ pathname: '/projects/', search: '?layout=grid' }, list)).toBe(true);
    expect(isSameDocumentNav({ pathname: '/projects/', search: '' }, list)).toBe(false);
  });
});
