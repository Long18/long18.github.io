import { Mesh, type BufferGeometry, type Group } from 'three';

import { inkShell } from '@long18/engine-world/actors/ink-shell';
import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';

const INK_BY = 0.07;

/** Adds one inked part (toon mesh plus its ink shell when outlines are on) to `g` and returns the mesh. */
export function part(g: Group, geom: BufferGeometry, color: string, mats: ExploreMaterials, x: number, y: number, z: number): Mesh {
  const m = new Mesh(geom, mats.toon(color));
  m.position.set(x, y, z);
  g.add(m);
  if (mats.outline) {
    const hull = new Mesh(inkShell(geom, INK_BY), mats.outline);
    hull.position.copy(m.position);
    g.add(hull);
  }
  return m;
}
