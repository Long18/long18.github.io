import type { BufferGeometry } from 'three';

/** Normals averaged over vertices that share a position, so seams and poles do not split the shell. */
function weldedNormals(g: BufferGeometry): Float32Array {
  const p = g.getAttribute('position');
  const n = g.getAttribute('normal');
  const keys: string[] = [];
  const sums = new Map<string, [number, number, number]>();
  for (let i = 0; i < p.count; i += 1) {
    const key = `${Math.round(p.getX(i) * 1e4)}|${Math.round(p.getY(i) * 1e4)}|${Math.round(p.getZ(i) * 1e4)}`;
    keys.push(key);
    const sum = sums.get(key) ?? [0, 0, 0];
    sum[0] += n.getX(i);
    sum[1] += n.getY(i);
    sum[2] += n.getZ(i);
    sums.set(key, sum);
  }
  const out = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 1) {
    const [x, y, z] = sums.get(keys[i]!)!;
    const len = Math.hypot(x, y, z) || 1;
    out.set([x / len, y / len, z / len], i * 3);
  }
  return out;
}

/** Ink shell for an inverted-hull outline: `g` pushed out along welded normals (a uniform scale stretches capsule ends into thick rings and spikes). */
export function inkShell(g: BufferGeometry, by: number): BufferGeometry {
  const out = g.clone();
  const p = out.getAttribute('position');
  const n = weldedNormals(g);
  for (let i = 0; i < p.count; i += 1) {
    p.setXYZ(i, p.getX(i) + n[i * 3]! * by, p.getY(i) + n[i * 3 + 1]! * by, p.getZ(i) + n[i * 3 + 2]! * by);
  }
  out.deleteAttribute('uv');
  out.computeBoundingSphere();
  return out;
}
