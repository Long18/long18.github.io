import { describe, expect, it } from 'vitest';

import { signMark } from '../../../../src/engine/stages/timeline/timeline-vars';
import {
  ROAD_DEPTH,
  roadArcLength,
  roadPoint,
  roadTangent,
  spawnBeside,
} from '../../../../src/engine/world/sets/timeline/timeline-road-curve';

describe('timeline road curve', () => {
  it('starts near the origin and ends deeper along −z', () => {
    const start = roadPoint(0);
    const end = roadPoint(1);
    expect(start.z).toBeGreaterThan(end.z);
    expect(end.z).toBeCloseTo(-ROAD_DEPTH, 1);
  });
  it('places each sign mark on the curve', () => {
    const n = 4;
    for (let i = 0; i < n; i += 1) {
      const u = signMark(i, n);
      const p = roadPoint(u);
      expect(Number.isFinite(p.x)).toBe(true);
      expect(Number.isFinite(p.z)).toBe(true);
    }
  });
  it('grows arc length monotonically', () => {
    expect(roadArcLength(0)).toBe(0);
    expect(roadArcLength(0.5)).toBeGreaterThan(roadArcLength(0.25));
    expect(roadArcLength(1)).toBeGreaterThan(roadArcLength(0.5));
  });
  it('offsets spawns beside the tangent', () => {
    const u = 0.5;
    const center = roadPoint(u);
    const side = spawnBeside(u);
    const tan = roadTangent(u);
    const along = (side.x - center.x) * tan.dx + (side.z - center.z) * tan.dz;
    expect(Math.abs(along)).toBeLessThan(0.05);
    expect(Math.hypot(side.x - center.x, side.z - center.z)).toBeGreaterThan(0.5);
  });
});