import { describe, expect, it } from 'vitest';

import { cameraAt } from '../../../src/engine/world/camera-path';
import type { CameraShot } from '../../../src/engine/world/camera-shot';

const keys = [
  { t: 0, shot: { position: [0, 9, 16] as [number, number, number], target: [0, 1, 0] as [number, number, number], fov: 35 } },
  { t: 1, shot: { position: [0, 7, 12] as [number, number, number], target: [0, 1, 0] as [number, number, number], fov: 30 } },
] as const;

describe('cameraAt', () => {
  it('clamps before the first key and after the last', () => {
    const early = cameraAt(keys, -1);
    expect(early.position).toEqual([0, 9, 16]);
    expect(early.fov).toBe(35);
    const late = cameraAt(keys, 2);
    expect(late.position).toEqual([0, 7, 12]);
    expect(late.fov).toBe(30);
  });

  it('smoothsteps in the middle and reuses `out`', () => {
    const out: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 0 };
    const mid = cameraAt(keys, 0.5, out);
    expect(mid).toBe(out);
    expect(mid.position[1]).toBeGreaterThan(7);
    expect(mid.position[1]).toBeLessThan(9);
    expect(mid.fov).toBeGreaterThan(30);
    expect(mid.fov).toBeLessThan(35);
  });
});