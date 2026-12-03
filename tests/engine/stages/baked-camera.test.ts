import { describe, expect, it } from 'vitest';

import { bakedShot } from '../../../src/engine/stages/baked-camera';
import type { CameraShot } from '../../../src/engine/world/camera-shot';

const shot = (): CameraShot => ({ position: [0, 0, 0], target: [0, 0, 0], fov: 30 });
const half = (a: number) => [Math.sin(a / 2), Math.cos(a / 2)] as const;

describe('bakedShot', () => {
  it('keeps the baked roll, so a camera turned about its view axis stays turned', () => {
    const [s, c] = half(0.6);
    const out = bakedShot([[0, 0, 0, 5, 0, 0, s, c], [10, 0, 0, 5, 0, 0, s, c]], 5, shot());
    expect(out.target).toEqual([0, 0, 4]);
    expect(out.roll).toBeCloseTo(0.6);
  });

  it('gives no roll to a level camera looking sideways', () => {
    const [s, c] = half(-Math.PI / 2); // yaw: looks along +x
    const out = bakedShot([[0, 1, 2, 3, 0, s, 0, c], [10, 1, 2, 3, 0, s, 0, c]], 0, shot());
    expect(out.target[0]).toBeCloseTo(2);
    expect(out.roll).toBeCloseTo(0);
  });
});
