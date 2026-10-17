import { describe, expect, it } from 'vitest';

import { explorePinUvFromIndex } from '../../src/content/explore-map-pin-layout';

describe('explorePinUvFromIndex', () => {
  it('keeps coordinates inside the allowed map band', () => {
    for (let i = 0; i < 120; i += 1) {
      const { u, v } = explorePinUvFromIndex(i);
      expect(u).toBeGreaterThanOrEqual(0.12);
      expect(u).toBeLessThanOrEqual(0.88);
      expect(v).toBeGreaterThanOrEqual(0.12);
      expect(v).toBeLessThanOrEqual(0.88);
    }
  });

  it('spreads indices without collapsing to one point', () => {
    const a = explorePinUvFromIndex(0);
    const b = explorePinUvFromIndex(1);
    expect(a.u).not.toBe(b.u);
    expect(a.v).not.toBe(b.v);
  });
});