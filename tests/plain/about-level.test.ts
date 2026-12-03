import { describe, expect, it } from 'vitest';

import { levelProgress } from '../../src/plain/about/level';

describe('about level progress', () => {
  it('measures the way from the last anniversary of the first start to the next', () => {
    const today = new Date(Date.UTC(2026, 9, 1));
    expect(levelProgress(['2022-04', '2025-01'], today)).toBeCloseTo(183 / 365, 2);
  });

  it('starts again on the anniversary and is empty with no roles', () => {
    expect(levelProgress(['2022-04'], new Date(Date.UTC(2026, 3, 1)))).toBe(0);
    expect(levelProgress([], new Date())).toBe(0);
  });
});
