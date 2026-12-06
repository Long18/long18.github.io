/** Plain 2D helpers on the ground plane; points are [x, z] world units. */
export type Pt = [x: number, z: number];

export function centroid(poly: Pt[]): Pt {
  let x = 0;
  let z = 0;
  for (const p of poly) {
    x += p[0];
    z += p[1];
  }
  return [x / poly.length, z / poly.length];
}

export function polygonArea(poly: Pt[]): number {
  let a = 0;
  for (let i = 0; i < poly.length; i += 1) {
    const p = poly[i]!;
    const q = poly[(i + 1) % poly.length]!;
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

export function pointInPolygon(x: number, z: number, poly: Pt[]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i, i += 1) {
    const [xi, zi] = poly[i]!;
    const [xj, zj] = poly[j]!;
    if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export function distToSegment(x: number, z: number, a: Pt, b: Pt): number {
  const dx = b[0] - a[0];
  const dz = b[1] - a[1];
  const len2 = dx * dx + dz * dz;
  const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / len2));
  return Math.hypot(x - (a[0] + t * dx), z - (a[1] + t * dz));
}

export function distToPolyline(x: number, z: number, line: Pt[]): number {
  let d = Infinity;
  for (let i = 0; i + 1 < line.length; i += 1) d = Math.min(d, distToSegment(x, z, line[i]!, line[i + 1]!));
  return d;
}

/** Andrew's monotone chain, counter-clockwise. */
export function convexHull(points: Pt[]): Pt[] {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (pts: Pt[]) => {
    const h: Pt[] = [];
    for (const q of pts) {
      while (h.length >= 2 && cross(h[h.length - 2]!, h[h.length - 1]!, q) <= 0) h.pop();
      h.push(q);
    }
    h.pop();
    return h;
  };
  return [...half(p), ...half([...p].reverse())];
}

/** Pushes every vertex of a convex-ish polygon `d` outward (negative pulls in) along its mitred normal. */
export function offsetPolygon(poly: Pt[], d: number): Pt[] {
  const c = centroid(poly);
  const ccw = poly.reduce((s, p, i) => s + (poly[(i + 1) % poly.length]![0] - p[0]) * (poly[(i + 1) % poly.length]![1] + p[1]), 0) < 0;
  return poly.map((p, i) => {
    const a = poly[(i + poly.length - 1) % poly.length]!;
    const b = poly[(i + 1) % poly.length]!;
    const n1 = norm(p[0] - a[0], p[1] - a[1], ccw);
    const n2 = norm(b[0] - p[0], b[1] - p[1], ccw);
    let mx = n1[0] + n2[0];
    let mz = n1[1] + n2[1];
    const ml = Math.hypot(mx, mz) || 1;
    mx /= ml;
    mz /= ml;
    const k = Math.min(1 / Math.max(0.5, mx * n1[0] + mz * n1[1]), 1.6);
    const out: Pt = [p[0] + mx * d * k, p[1] + mz * d * k];
    return Math.hypot(out[0] - c[0], out[1] - c[1]) < 0.01 ? p : out;
  });
}

function norm(dx: number, dz: number, ccw: boolean): Pt {
  const l = Math.hypot(dx, dz) || 1;
  return ccw ? [dz / l, -dx / l] : [-dz / l, dx / l];
}

/** Replaces each corner with a quadratic curve of up to `radius` along both edges. */
export function roundPolygon(poly: Pt[], radius: number, steps = 6): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i += 1) {
    const p = poly[i]!;
    const a = poly[(i + poly.length - 1) % poly.length]!;
    const b = poly[(i + 1) % poly.length]!;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const r = Math.min(radius, la / 2, lb / 2);
    const s: Pt = [p[0] + ((a[0] - p[0]) / la) * r, p[1] + ((a[1] - p[1]) / la) * r];
    const e: Pt = [p[0] + ((b[0] - p[0]) / lb) * r, p[1] + ((b[1] - p[1]) / lb) * r];
    for (let k = 0; k <= steps; k += 1) {
      const t = k / steps;
      const u = 1 - t;
      out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]]);
    }
  }
  return out;
}

/** Chaikin corner cutting that keeps both end points, so a road bends smoothly but still starts and ends where the data says. */
export function smoothLine(line: Pt[], rounds = 2): Pt[] {
  let pts = line;
  for (let r = 0; r < rounds; r += 1) {
    const next: Pt[] = [pts[0]!];
    for (let i = 0; i + 1 < pts.length; i += 1) {
      const a = pts[i]!;
      const b = pts[i + 1]!;
      next.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]);
    }
    next.push(pts[pts.length - 1]!);
    pts = next;
  }
  return pts;
}

/** Stretches of `line` that run over water, as [start, end] pairs padded by `pad` so the bridge lands on the bank. */
export function bridgeSpans(line: Pt[], waters: Pt[][], pad = 0.7): [Pt, Pt][] {
  const spans: [Pt, Pt][] = [];
  let open: Pt | null = null;
  let last: Pt | null = null;
  const STEP = 0.25;
  for (let i = 0; i + 1 < line.length; i += 1) {
    const a = line[i]!;
    const b = line[i + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / (len || 1);
    const dz = (b[1] - a[1]) / (len || 1);
    for (let d = 0; d <= len; d += STEP) {
      const p: Pt = [a[0] + dx * d, a[1] + dz * d];
      const wet = waters.some((w) => pointInPolygon(p[0], p[1], w));
      if (wet && !open) open = [p[0] - dx * pad, p[1] - dz * pad];
      if (!wet && open && last) {
        spans.push([open, [last[0] + dx * pad, last[1] + dz * pad]]);
        open = null;
      }
      last = p;
    }
  }
  if (open && last) spans.push([open, last]);
  return spans;
}
