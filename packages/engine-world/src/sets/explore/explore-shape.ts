import { ExtrudeGeometry, Path, Shape, ShapeGeometry, type BufferGeometry } from 'three';

import type { Pt } from '@long18/engine-world/sets/explore/explore-geometry';

const signed = (pts: Pt[]) =>
  pts.reduce((s, p, i) => s + p[0] * pts[(i + 1) % pts.length]![1] - pts[(i + 1) % pts.length]![0] * p[1], 0);

/** A ground-plane outline as a three Shape (shape y is -z, so a geometry rotated flat lands on the same x/z). */
export function groundShape(outline: Pt[], holes: Pt[][] = []): Shape {
  const shape = new Shape();
  outline.forEach(([x, z], i) => (i === 0 ? shape.moveTo(x, -z) : shape.lineTo(x, -z)));
  shape.closePath();
  const outerCcw = signed(outline.map(([x, z]) => [x, -z] as Pt)) > 0;
  for (const hole of holes) {
    const pts = hole.map(([x, z]) => [x, -z] as Pt);
    const ccw = signed(pts) > 0;
    const path = new Path();
    (ccw === outerCcw ? pts.reverse() : pts).forEach(([x, y], i) => (i === 0 ? path.moveTo(x, y) : path.lineTo(x, y)));
    path.closePath();
    shape.holes.push(path);
  }
  return shape;
}

/** Flat filled outline lying at y = 0 (position the mesh to lift it). */
export function flatGeometry(outline: Pt[], holes: Pt[][] = []): BufferGeometry {
  const g = new ShapeGeometry(groundShape(outline, holes));
  g.rotateX(-Math.PI / 2);
  return g;
}

/** Slab from y = 0 up to `depth`; groups 0 = top and bottom faces, 1 = sides. */
export function slabGeometry(outline: Pt[], depth: number, bevel: number, holes: Pt[][] = []): BufferGeometry {
  const g = new ExtrudeGeometry(groundShape(outline, holes), {
    depth: depth - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 1,
  });
  g.rotateX(-Math.PI / 2);
  g.translate(0, bevel, 0);
  return g;
}
