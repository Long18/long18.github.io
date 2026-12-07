import { BoxGeometry, BufferAttribute, BufferGeometry, Group, Mesh } from 'three';

import { type Pt, bridgeSpans, smoothLine } from '@long18/engine-world/sets/explore/explore-geometry';
import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { part } from '@long18/engine-world/sets/explore/explore-part';
import { WOOD, WOOD_DARK } from '@long18/engine-world/sets/explore/explore-palette';

const EDGE = 0.85;
const HALF = 0.68;
const DASH = 0.55;
const GAP = 0.5;
const DASH_HALF = 0.05;

/** Triangle strip of width 2 * `half` along `line` at y = 0, mitred at the corners. */
export function ribbonGeometry(line: Pt[], half: number): BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < line.length; i += 1) {
    const p = line[i]!;
    const a = line[Math.max(0, i - 1)]!;
    const b = line[Math.min(line.length - 1, i + 1)]!;
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const l = Math.hypot(dx, dz) || 1;
    pos.push(p[0] - (dz / l) * half, 0, p[1] + (dx / l) * half, p[0] + (dz / l) * half, 0, p[1] - (dx / l) * half);
    if (i > 0) idx.push(i * 2 - 2, i * 2, i * 2 - 1, i * 2 - 1, i * 2, i * 2 + 1);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Quads of centre-line dashes along `line`, one geometry for the whole road. */
export function dashGeometry(line: Pt[]): BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  let carry = 0;
  for (let i = 0; i + 1 < line.length; i += 1) {
    const a = line[i]!;
    const b = line[i + 1]!;
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const dx = (b[0] - a[0]) / (len || 1);
    const dz = (b[1] - a[1]) / (len || 1);
    for (let d = -carry; d < len; d += DASH + GAP) {
      const s = Math.max(0, d);
      const e = Math.min(len, d + DASH);
      if (e - s < 0.1) continue;
      const base = pos.length / 3;
      for (const t of [s, e]) {
        const x = a[0] + dx * t;
        const z = a[1] + dz * t;
        pos.push(x - dz * DASH_HALF, 0, z + dx * DASH_HALF, x + dz * DASH_HALF, 0, z - dx * DASH_HALF);
      }
      idx.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
    }
    carry = (len - carry) % (DASH + GAP);
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/** Ink-edged roads with a dashed centre line, plus a plank bridge wherever a road runs over water. */
export function buildRoads(roads: Pt[][], waters: Pt[][], y: number, mats: ExploreMaterials): Group {
  const group = new Group();
  const flat = (geom: BufferGeometry, material: Mesh['material'], dy: number) => {
    const m = new Mesh(geom, material);
    m.position.y = y + dy;
    group.add(m);
  };
  for (const raw of roads) {
    const line = smoothLine(raw);
    flat(ribbonGeometry(line, EDGE), mats.ink, 0);
    flat(ribbonGeometry(line, HALF), mats.road, 0.012);
    flat(dashGeometry(line), mats.ink, 0.024);
    for (const [a, b] of bridgeSpans(line, waters)) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const bridge = new Group();
      bridge.position.set((a[0] + b[0]) / 2, y - 0.1, (a[1] + b[1]) / 2);
      bridge.rotation.y = -Math.atan2(b[1] - a[1], b[0] - a[0]);
      part(bridge, new BoxGeometry(len, 0.14, 1.6), WOOD, mats, 0, 0, 0);
      for (const side of [-1, 1]) {
        part(bridge, new BoxGeometry(len, 0.1, 0.1), WOOD_DARK, mats, 0, 0.35, side * 0.75);
        for (const t of [-0.5, 0.5]) part(bridge, new BoxGeometry(0.12, 0.7, 0.12), WOOD_DARK, mats, t * len, 0.1, side * 0.75);
      }
      group.add(bridge);
    }
  }
  return group;
}
