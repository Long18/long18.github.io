/** Pooled body state, one slot per dropped jelly person. Positions are world units; `y` is the feet. */
export type DropBodies = {
  x: Float32Array;
  y: Float32Array;
  z: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  vz: Float32Array;
};

/** A solid ground circle no body may enter (the pedestal with its trio, fixed crowd members). */
export type KeepOut = { x: number; z: number; r: number };

export const DROP_GRAVITY = 22;
export const DROP_BOUNCE = 0.52;
/** Per-step ground friction on the horizontal velocity. */
const GROUND_DAMP = 0.9;
const REST_SPEED = 0.7;

export const createDropBodies = (cap: number): DropBodies => ({
  x: new Float32Array(cap),
  y: new Float32Array(cap),
  z: new Float32Array(cap),
  vx: new Float32Array(cap),
  vy: new Float32Array(cap),
  vz: new Float32Array(cap),
});

/** Pushes slot `i` out of a circle (body radius `r` plus the circle's) and drops the inward velocity. */
function pushOut(b: DropBodies, i: number, cx: number, cz: number, min: number): void {
  let dx = b.x[i]! - cx;
  let dz = b.z[i]! - cz;
  let d = Math.hypot(dx, dz);
  if (d >= min) return;
  if (d < 1e-4) {
    dx = 1;
    dz = 0;
    d = 1;
  }
  const nx = dx / d;
  const nz = dz / d;
  const gap = min - d;
  b.x[i] = b.x[i]! + nx * gap;
  b.z[i] = b.z[i]! + nz * gap;
  const inward = b.vx[i]! * nx + b.vz[i]! * nz;
  if (inward < 0) {
    b.vx[i] = b.vx[i]! - nx * inward * 1.4;
    b.vz[i] = b.vz[i]! - nz * inward * 1.4;
  }
}

/** One fixed step: gravity, ground bounce with damping, keep-out circles, then pairwise circle separation. Mutates only; allocates nothing. */
export function stepDrops(b: DropBodies, count: number, dt: number, r: number, solids: readonly KeepOut[]): void {
  for (let i = 0; i < count; i += 1) {
    b.vy[i] = b.vy[i]! - DROP_GRAVITY * dt;
    b.x[i] = b.x[i]! + b.vx[i]! * dt;
    b.y[i] = b.y[i]! + b.vy[i]! * dt;
    b.z[i] = b.z[i]! + b.vz[i]! * dt;
    if (b.y[i]! <= 0) {
      b.y[i] = 0;
      b.vy[i] = -b.vy[i]! * DROP_BOUNCE < REST_SPEED ? 0 : -b.vy[i]! * DROP_BOUNCE;
      b.vx[i] = b.vx[i]! * GROUND_DAMP;
      b.vz[i] = b.vz[i]! * GROUND_DAMP;
      if (Math.abs(b.vx[i]!) < 0.02) b.vx[i] = 0;
      if (Math.abs(b.vz[i]!) < 0.02) b.vz[i] = 0;
    }
    for (const s of solids) pushOut(b, i, s.x, s.z, s.r + r);
  }
  for (let i = 0; i < count; i += 1) {
    for (let j = i + 1; j < count; j += 1) {
      // Bodies at different heights pass each other: a falling one only shoves a body near the same height.
      if (Math.abs(b.y[i]! - b.y[j]!) > r * 2) continue;
      let dx = b.x[i]! - b.x[j]!;
      let dz = b.z[i]! - b.z[j]!;
      let d = Math.hypot(dx, dz);
      if (d >= r * 2) continue;
      if (d < 1e-4) {
        dx = 1;
        dz = 0;
        d = 1;
      }
      const half = (r * 2 - d) / 2 / d;
      b.x[i] = b.x[i]! + dx * half;
      b.z[i] = b.z[i]! + dz * half;
      b.x[j] = b.x[j]! - dx * half;
      b.z[j] = b.z[j]! - dz * half;
    }
  }
}

/** True when every body lies on the ground and no longer moves. */
export function dropsAsleep(b: DropBodies, count: number): boolean {
  for (let i = 0; i < count; i += 1) {
    if (b.y[i]! > 0 || b.vy[i]! !== 0 || b.vx[i]! !== 0 || b.vz[i]! !== 0) return false;
  }
  return true;
}
