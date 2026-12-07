import {
  BoxGeometry,
  CircleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  IcosahedronGeometry,
  type Object3D,
} from 'three';

import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { part } from '@long18/engine-world/sets/explore/explore-part';
import { BLADE, CREAM, INK, JELLY_BLUE, JELLY_RED, JELLY_YELLOW, MOUNTAIN, PAPER, WOOD, WOOD_DARK } from '@long18/engine-world/sets/explore/explore-palette';
import type { ZoneKind } from '@long18/engine-world/sets/explore/explore-district-plan';

export type Landmark = { group: Group; spin: Object3D | null };

function windmill(mats: ExploreMaterials): Landmark {
  const g = new Group();
  part(g, new CylinderGeometry(0.75, 1.05, 2.5, 10), PAPER, mats, 0, 1.25, 0);
  part(g, new ConeGeometry(1.05, 1.1, 10), JELLY_RED, mats, 0, 3.05, 0);
  const spin = new Group();
  spin.position.set(0, 2.45, 0.95);
  for (let i = 0; i < 4; i += 1) {
    const blade = new Group();
    blade.rotation.z = (i * Math.PI) / 2;
    part(blade, new BoxGeometry(0.34, 1.9, 0.07), BLADE, mats, 0, 1.05, 0);
    spin.add(blade);
  }
  part(spin, new IcosahedronGeometry(0.2, 1), JELLY_YELLOW, mats, 0, 0, 0.05);
  g.add(spin);
  return { group: g, spin };
}

function hall(mats: ExploreMaterials): Landmark {
  const g = new Group();
  part(g, new BoxGeometry(2.6, 1.4, 1.9), CREAM, mats, 0, 0.7, 0);
  part(g, new ConeGeometry(1.95, 0.9, 4).rotateY(Math.PI / 4), JELLY_BLUE, mats, 0, 1.85, 0);
  part(g, new BoxGeometry(0.95, 2.4, 0.95), PAPER, mats, 0.9, 1.2, -0.2);
  part(g, new ConeGeometry(0.85, 1.1, 4).rotateY(Math.PI / 4), JELLY_RED, mats, 0.9, 2.95, -0.2);
  part(g, new CircleGeometry(0.3, 16), JELLY_YELLOW, mats, 0.9, 2.1, 0.3);
  part(g, new BoxGeometry(0.55, 0.8, 0.06), WOOD, mats, -0.4, 0.4, 0.97);
  return { group: g, spin: null };
}

function lighthouse(mats: ExploreMaterials, toward: [number, number]): Landmark {
  const g = new Group();
  part(g, new CylinderGeometry(0.7, 0.95, 1.2, 12), PAPER, mats, 0, 0.6, 0);
  part(g, new CylinderGeometry(0.58, 0.7, 1.1, 12), JELLY_RED, mats, 0, 1.75, 0);
  part(g, new CylinderGeometry(0.48, 0.58, 1.0, 12), PAPER, mats, 0, 2.8, 0);
  part(g, new CylinderGeometry(0.4, 0.4, 0.5, 12), JELLY_YELLOW, mats, 0, 3.55, 0);
  part(g, new ConeGeometry(0.62, 0.6, 12), JELLY_RED, mats, 0, 4.1, 0);
  // Dock reaching into the pond, and a boat at its end.
  const dock = new Group();
  dock.rotation.y = -Math.atan2(toward[1], toward[0]);
  part(dock, new BoxGeometry(3.2, 0.12, 0.9), WOOD, mats, 2.4, 0.1, 0);
  part(dock, new BoxGeometry(0.14, 1, 0.14), WOOD_DARK, mats, 3.8, -0.3, 0.5);
  part(dock, new BoxGeometry(0.14, 1, 0.14), WOOD_DARK, mats, 3.8, -0.3, -0.5);
  part(dock, new BoxGeometry(1.1, 0.28, 0.55), JELLY_RED, mats, 4.7, -0.3, 1.1);
  part(dock, new ConeGeometry(0.4, 0.9, 3), PAPER, mats, 4.7, 0.3, 1.1);
  g.add(dock);
  return { group: g, spin: null };
}

function peak(mats: ExploreMaterials): Landmark {
  const g = new Group();
  part(g, new ConeGeometry(2.1, 3.6, 8), MOUNTAIN, mats, 0, 1.8, 0);
  part(g, new ConeGeometry(0.85, 1.25, 8), PAPER, mats, 0, 3.15, 0);
  part(g, new CylinderGeometry(0.03, 0.03, 0.9, 5), INK, mats, 0, 4.2, 0);
  part(g, new BoxGeometry(0.5, 0.28, 0.04), JELLY_RED, mats, 0.27, 4.4, 0);
  return { group: g, spin: null };
}

/** One landmark per district, sized to read at the opening zoom (about 3 to 5 world units tall). */
export function buildLandmark(kind: ZoneKind, mats: ExploreMaterials, toward: [number, number]): Landmark {
  if (kind === 'meadow') return windmill(mats);
  if (kind === 'village') return hall(mats);
  if (kind === 'lake') return lighthouse(mats, toward);
  return peak(mats);
}
