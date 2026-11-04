import { describe, expect, it } from 'vitest';

import { isProjectDetailPath } from '../../src/plain/use-project-flight';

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
