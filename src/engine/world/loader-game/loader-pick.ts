/** Nearest sphere hit by a ray (direction need not be unit length), or -1. Spheres sit on `cy[i] + lift`. */
export function pickSphere(
  ray: { ox: number; oy: number; oz: number; dx: number; dy: number; dz: number },
  cx: Float32Array,
  cy: Float32Array,
  cz: Float32Array,
  count: number,
  lift: number,
  radius: number,
): number {
  const len = Math.hypot(ray.dx, ray.dy, ray.dz) || 1;
  const dx = ray.dx / len;
  const dy = ray.dy / len;
  const dz = ray.dz / len;
  let best = -1;
  let bestT = Infinity;
  for (let i = 0; i < count; i += 1) {
    const mx = cx[i]! - ray.ox;
    const my = cy[i]! + lift - ray.oy;
    const mz = cz[i]! - ray.oz;
    const t = mx * dx + my * dy + mz * dz;
    if (t < 0) continue;
    const miss2 = mx * mx + my * my + mz * mz - t * t;
    if (miss2 <= radius * radius && t < bestT) {
      best = i;
      bestT = t;
    }
  }
  return best;
}
