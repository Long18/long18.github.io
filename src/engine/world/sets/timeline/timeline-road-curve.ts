/** World units: road runs +x and −z (into depth); `u` is scroll progress 0..1. */
export const ROAD_DEPTH = 40;
export const ROAD_SPAN = 12;
export const SPAWN_BESIDE = 1.35;

export type RoadPoint = { readonly x: number; readonly y: number; readonly z: number };

const clamp01 = (u: number) => (u < 0 ? 0 : u > 1 ? 1 : u);

/** Position on the winding ribbon; matches `signMark(i, n) = i / n` along `u`. */
export function roadPoint(u: number): RoadPoint {
  const t = clamp01(u);
  const wave = Math.sin(2 * Math.PI * t);
  return {
    x: -ROAD_SPAN * 0.5 + t * ROAD_SPAN + 1.1 * wave,
    y: 0.04 + 0.12 * wave,
    z: -t * ROAD_DEPTH,
  };
}

/** Unit tangent in the x–z plane (feet stay on y from `roadPoint`). */
export function roadTangent(u: number): { dx: number; dz: number } {
  const e = 0.004;
  const a = roadPoint(u - e);
  const b = roadPoint(u + e);
  const dx = b.x - a.x;
  const dz = b.z - a.z;
  const len = Math.hypot(dx, dz) || 1;
  return { dx: dx / len, dz: dz / len };
}

const arcTable = (() => {
  const steps = 64;
  const uAtLen: number[] = [0];
  let len = 0;
  let prev = roadPoint(0);
  for (let i = 1; i <= steps; i += 1) {
    const p = roadPoint(i / steps);
    len += Math.hypot(p.x - prev.x, p.z - prev.z);
    uAtLen.push(len);
    prev = p;
  }
  return { total: len, uAtLen, steps };
})();

/** Arc length from the road start to progress `u` (world units). */
export function roadArcLength(u: number): number {
  const t = clamp01(u);
  const idx = t * arcTable.steps;
  const i0 = Math.floor(idx);
  const i1 = Math.min(arcTable.steps, i0 + 1);
  const f = idx - i0;
  const a = arcTable.uAtLen[i0]!;
  const b = arcTable.uAtLen[i1]!;
  return a + (b - a) * f;
}

/** Ground xz beside a sign, left of travel direction. */
export function spawnBeside(u: number): { x: number; z: number } {
  const { x, z } = roadPoint(u);
  const { dx, dz } = roadTangent(u);
  return { x: x - SPAWN_BESIDE * dz, z: z + SPAWN_BESIDE * dx };
}