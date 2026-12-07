import { type Pt, centroid, offsetPolygon, pointInPolygon, smoothLine } from '@long18/engine-world/sets/explore/explore-geometry';

/** The time road winds in from the harbour on the west shore (by the lake) to the hilltop at the island's centre. */
export const HARBOUR: Pt = [-16.5, 0];
export const HILLTOP: Pt = [0, 0];
const TURNS = 1.45;
const R_START = 16.5;
const R_END = 2.4;
/** Gentle sideways sway so the road winds rather than circles. */
const SWAY = 0.5;
const SAMPLES = 140;
/** How far the road keeps from a pond edge, so buildings on either side stay on land. */
const POND_MARGIN = 4.4;

/** Dense, smooth road centre line from the harbour (oldest) to the hilltop (newest); bends round every pond. */
export function timeRoadCurve(ponds: Pt[][]): Pt[] {
  const wide = ponds.map((p) => ({ poly: offsetPolygon(p, POND_MARGIN), c: centroid(p) }));
  const raw: Pt[] = [];
  for (let i = 0; i <= SAMPLES; i += 1) {
    const t = i / SAMPLES;
    const a = Math.PI + Math.PI * 2 * TURNS * t;
    const r = R_START + (R_END - R_START) * t + Math.sin(t * TURNS * Math.PI * 8) * SWAY * Math.sin(t * Math.PI);
    let x = Math.cos(a) * r;
    let z = Math.sin(a) * r;
    for (const w of wide) {
      for (let guard = 0; guard < 60 && pointInPolygon(x, z, w.poly); guard += 1) {
        const l = Math.hypot(x - w.c[0], z - w.c[1]) || 1;
        x += ((x - w.c[0]) / l) * 0.25;
        z += ((z - w.c[1]) / l) * 0.25;
      }
    }
    raw.push([x, z]);
  }
  return smoothLine(raw, 2);
}

export function curveLength(line: Pt[]): number {
  let l = 0;
  for (let i = 0; i + 1 < line.length; i += 1) l += Math.hypot(line[i + 1]![0] - line[i]![0], line[i + 1]![1] - line[i]![1]);
  return l;
}

/** Point and unit tangent at arc length `s` along `line` (clamped to its ends). */
export function curveAt(line: Pt[], s: number): { x: number; z: number; tx: number; tz: number } {
  let left = Math.max(0, s);
  for (let i = 0; i + 1 < line.length; i += 1) {
    const a = line[i]!;
    const b = line[i + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    if (left <= len || i + 2 === line.length) {
      const k = len === 0 ? 0 : Math.min(1, left / len);
      return { x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, tx: (b[0] - a[0]) / (len || 1), tz: (b[1] - a[1]) / (len || 1) };
    }
    left -= len;
  }
  const p = line[0]!;
  return { x: p[0], z: p[1], tx: 1, tz: 0 };
}
