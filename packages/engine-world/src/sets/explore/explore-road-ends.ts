import { BoxGeometry, ConeGeometry, CylinderGeometry, Group } from 'three';

import type { ExploreMaterials } from '@long18/engine-world/sets/explore/explore-map-materials';
import { part } from '@long18/engine-world/sets/explore/explore-part';
import { HILLS, JELLY_BLUE, JELLY_RED, PAPER, WOOD, WOOD_DARK } from '@long18/engine-world/sets/explore/explore-palette';
import { HARBOUR, HILLTOP } from '@long18/engine-world/sets/explore/explore-road-curve';
import { ROAD_Y } from '@long18/engine-world/sets/explore/explore-terrain';

/**
 * The two ends of the time road: a wooden pier with a bollard and a small boat at the harbour (oldest), and a stepped
 * hill with a flag at the centre (newest). `heightAt` is the ground under a point.
 */
export function buildRoadEnds(mats: ExploreMaterials, heightAt: (x: number, z: number) => number): Group {
  const g = new Group();
  const pier = new Group();
  pier.position.set(HARBOUR[0] - 2.4, ROAD_Y - 0.1, HARBOUR[1]);
  pier.rotation.y = Math.PI / 2;
  part(pier, new BoxGeometry(2.4, 0.16, 5), WOOD, mats, 0, 0, 0);
  for (const x of [-1.05, 1.05]) for (const z of [-2, 0.2, 2.2]) part(pier, new CylinderGeometry(0.12, 0.12, 0.55, 6), WOOD_DARK, mats, x, -0.25, z);
  part(pier, new CylinderGeometry(0.14, 0.18, 0.5, 8), JELLY_RED, mats, 0.9, 0.3, 2.1);
  const boat = new Group();
  boat.position.set(3.3, -0.08, 1.2);
  part(boat, new BoxGeometry(1.1, 0.3, 2.2), JELLY_BLUE, mats, 0, 0.05, 0);
  part(boat, new BoxGeometry(0.06, 1.1, 0.06), WOOD, mats, 0, 0.7, 0);
  part(boat, new ConeGeometry(0.5, 0.9, 3).rotateZ(-Math.PI / 2).translate(0.3, 0.75, 0.1), PAPER, mats, 0, 0, 0);
  pier.add(boat);
  g.add(pier);
  const top = new Group();
  top.position.set(HILLTOP[0], heightAt(HILLTOP[0], HILLTOP[1]) - 0.02, HILLTOP[1]);
  part(top, new CylinderGeometry(2.1, 2.7, 0.55, 18), HILLS[1]!, mats, 0, 0.275, 0);
  part(top, new CylinderGeometry(1.35, 1.8, 0.55, 18), HILLS[2]!, mats, 0, 0.8, 0);
  part(top, new CylinderGeometry(0.04, 0.04, 1.6, 6), PAPER, mats, 0, 1.9, 0);
  part(top, new BoxGeometry(0.85, 0.5, 0.04), JELLY_RED, mats, 0.45, 2.45, 0);
  g.add(top);
  return g;
}
