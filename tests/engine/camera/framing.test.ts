import { describe, expect, it } from 'vitest';

import { DEFAULT_CAP_FOV, DEFAULT_DESIGN_FOV } from '../../../src/engine/camera/camera-config';
import { fovFor } from '../../../src/engine/camera/framing';

describe('fovFor', () => {
  const designAspect = 16 / 9;

  it('returns design fov at or above the design aspect', () => {
    expect(
      fovFor({ designAspect, designFov: DEFAULT_DESIGN_FOV, aspect: designAspect, capFov: DEFAULT_CAP_FOV }),
    ).toBe(30);
    expect(
      fovFor({ designAspect, designFov: DEFAULT_DESIGN_FOV, aspect: 2, capFov: DEFAULT_CAP_FOV }),
    ).toBe(30);
  });

  it('widens toward the cap as the viewport narrows', () => {
    const mid = fovFor({ designAspect, designFov: 30, aspect: designAspect / 2, capFov: 40 });
    expect(mid).toBe(35);
    expect(
      fovFor({ designAspect, designFov: 30, aspect: 0, capFov: 40 }),
    ).toBe(40);
  });

  it('uses defaults from camera-config', () => {
    expect(
      fovFor({ designAspect, designFov: DEFAULT_DESIGN_FOV, aspect: 9 / 16, capFov: DEFAULT_CAP_FOV }),
    ).toBeGreaterThan(DEFAULT_DESIGN_FOV);
    expect(
      fovFor({ designAspect, designFov: DEFAULT_DESIGN_FOV, aspect: 9 / 16, capFov: DEFAULT_CAP_FOV }),
    ).toBeLessThanOrEqual(DEFAULT_CAP_FOV);
  });
});