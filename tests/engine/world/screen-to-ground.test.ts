import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { screenToGround } from '../../../src/engine/world/screen-to-ground';

describe('screenToGround', () => {
  it('hits the y=0 plane under the camera center', () => {
    const camera = new PerspectiveCamera(35, 1, 0.1, 200);
    camera.position.set(0, 9, 16);
    camera.lookAt(0, 1, 0);
    camera.updateMatrixWorld();
    const pt = screenToGround(camera, 800, 600, 0, 0, 400, 300);
    expect(pt.x).toBeCloseTo(0, 0);
    expect(Number.isFinite(pt.z)).toBe(true);
  });
});