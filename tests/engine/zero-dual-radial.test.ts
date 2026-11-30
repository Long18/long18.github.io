import { describe, expect, it } from 'vitest';

import { dualRadialMix, dualRadialPixels, STAGE1_DUAL_RADIAL } from '../../src/engine/world/zero/zero-dual-radial';

describe("Zero's dual-radial background", () => {
  it('glows fully at the top and bottom centres', () => {
    expect(dualRadialMix(STAGE1_DUAL_RADIAL, 0.5, 0)).toBeCloseTo(1);
    expect(dualRadialMix(STAGE1_DUAL_RADIAL, 0.5, 1)).toBeCloseTo(1);
  });
  it('is partly lit at a corner and reads the top row as the glow colour', () => {
    const corner = dualRadialMix(STAGE1_DUAL_RADIAL, 0, 0);
    expect(corner).toBeGreaterThan(0.2);
    expect(corner).toBeLessThan(0.6);
    const px = dualRadialPixels(STAGE1_DUAL_RADIAL, 256, 144);
    const mid = Math.floor(128) * 4;
    expect([px[mid], px[mid + 1], px[mid + 2]]).toEqual([...STAGE1_DUAL_RADIAL.glowColor]);
    expect(STAGE1_DUAL_RADIAL.glowColor).toEqual([244, 243, 239]);
  });
});
