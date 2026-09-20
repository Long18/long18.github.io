import { describe, expect, it } from 'vitest';

import { sampleCameraPath, type CameraPath } from '../../../src/engine/camera/camera-path';

const path: CameraPath = [
  { t: 0, position: [0, 0, 5], target: [0, 0, 0] },
  { t: 0.5, position: [0, 1, 4], target: [0, 0.5, 0] },
  { t: 1, position: [0, 2, 3], target: [0, 1, 0] },
];

describe('sampleCameraPath', () => {
  it('returns exact endpoints', () => {
    expect(sampleCameraPath(path, 0)).toEqual({ position: [0, 0, 5], target: [0, 0, 0] });
    expect(sampleCameraPath(path, 1)).toEqual({ position: [0, 2, 3], target: [0, 1, 0] });
  });

  it('clamps below zero and above one', () => {
    expect(sampleCameraPath(path, -1)).toEqual(sampleCameraPath(path, 0));
    expect(sampleCameraPath(path, 2)).toEqual(sampleCameraPath(path, 1));
  });

  it('is monotonic in t between keys', () => {
    const steps = [0, 0.05, 0.1, 0.25, 0.5, 0.75, 0.9, 1];
    const samples = steps.map((t) => sampleCameraPath(path, t));
    for (let i = 1; i < samples.length; i++) {
      expect(samples[i].position[1]).toBeGreaterThanOrEqual(samples[i - 1].position[1] - 1e-9);
      expect(samples[i].position[2]).toBeLessThanOrEqual(samples[i - 1].position[2] + 1e-9);
    }
  });

  it('eases through the midpoint key', () => {
    const mid = sampleCameraPath(path, 0.5);
    expect(mid.position[1]).toBeCloseTo(1, 5);
    expect(mid.target[1]).toBeCloseTo(0.5, 5);
  });
});