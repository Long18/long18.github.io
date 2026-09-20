import { PerspectiveCamera } from 'three';
import { describe, expect, it } from 'vitest';

import { applyCamera } from '../../../src/engine/camera/apply-camera';
import type { CameraPath } from '../../../src/engine/camera/camera-path';

const path: CameraPath = [
  { t: 0, position: [0, 0, 10], target: [0, 0, 0] },
  { t: 1, position: [0, 0, 10], target: [0, 0, 0] },
];

function baseInput(overrides: Partial<Parameters<typeof applyCamera>[1]> = {}) {
  return {
    path,
    t: 0,
    rigOffset: { x: 0, y: 0 },
    influence: 1,
    zoom: 0,
    fov: 30,
    ...overrides,
  };
}

describe('applyCamera', () => {
  it('does not accumulate rig offset over repeated frames', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    const rig = { x: 0.1, y: 0.05 };
    const first = { x: 0, y: 0, z: 0 };

    for (let i = 0; i < 100; i++) {
      applyCamera(camera, baseInput({ rigOffset: rig, influence: 1 }));
      if (i === 0) {
        first.x = camera.position.x;
        first.y = camera.position.y;
        first.z = camera.position.z;
      } else {
        expect(camera.position.x).toBeCloseTo(first.x, 8);
        expect(camera.position.y).toBeCloseTo(first.y, 8);
        expect(camera.position.z).toBeCloseTo(first.z, 8);
      }
    }
  });

  it('pulls toward the target by the zoom share', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    applyCamera(camera, baseInput({ zoom: 0 }));
    const farZ = camera.position.z;

    applyCamera(camera, baseInput({ zoom: 0.3 }));
    expect(camera.position.z).toBeCloseTo(farZ + (0 - farZ) * 0.3, 5);
    expect(camera.position.x).toBeCloseTo(0, 5);
    expect(camera.position.y).toBeCloseTo(0, 5);
  });

  it('drops rig offset when influence is zero', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    applyCamera(camera, baseInput({ rigOffset: { x: 0.2, y: -0.1 }, influence: 0 }));
    expect(camera.position.x).toBeCloseTo(0, 8);
    expect(camera.position.y).toBeCloseTo(0, 8);
    expect(camera.position.z).toBeCloseTo(10, 8);
  });

  it('sets fov on the camera', () => {
    const camera = new PerspectiveCamera(30, 1, 0.1, 100);
    applyCamera(camera, baseInput({ fov: 40 }));
    expect(camera.fov).toBe(40);
  });
});