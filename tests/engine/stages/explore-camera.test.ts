import { describe, expect, it } from 'vitest';

import { exploreCameraDistance } from '../../../src/engine/stages/explore/explore-entry-framing';

describe('explore camera', () => {
  it('matches the distance that fills a 30 degree view', () => {
    const distance = exploreCameraDistance(5, 1, 30);
    expect(distance).toBeCloseTo(5 / Math.tan((30 * Math.PI) / 360), 5);
  });
});
