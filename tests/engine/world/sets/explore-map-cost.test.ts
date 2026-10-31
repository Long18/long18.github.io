import { describe, expect, it } from 'vitest';
import { Group, InstancedMesh, Mesh } from 'three';

import { defaultExploreMapRow } from '../../../../src/content/explore-map-defaults';
import { loadSnapshot } from '../../../../src/content/snapshot/load-snapshot';
import { buildCodeMap } from '../../../../src/engine/world/sets/explore/explore-map-mesh';
import { createExploreMaterials } from '../../../../src/engine/world/sets/explore/explore-map-materials';
import { distToPolyline } from '../../../../src/engine/world/sets/explore/explore-geometry';
import { exploreTown } from '../../../../src/engine/world/sets/explore/explore-town';

const town = exploreTown(loadSnapshot('en'));
const feet = town.spots.map((s) => [s.x, s.z] as [number, number]);

function stats(low: boolean) {
  const mats = createExploreMaterials(!low);
  const root = new Group();
  const d = defaultExploreMapRow;
  buildCodeMap(root, d.zones, [town.curve], d.props, feet, mats, low);
  let draws = 0;
  let instances = 0;
  root.traverse((o) => {
    if (!(o as Mesh).isMesh) return;
    draws += 1;
    if ((o as InstancedMesh).isInstancedMesh) instances += (o as InstancedMesh).count;
  });
  mats.dispose();
  return { draws, instances };
}

describe('code-built map cost', () => {
  const high = stats(false);
  const low = stats(true);
  it('stays within a draw-call budget (instanced props, not one mesh each)', () => {
    expect(high.draws).toBeLessThan(160);
    expect(high.instances).toBeGreaterThan(300);
  });
  it('halves instances and drops outlines on the low tier', () => {
    expect(low.instances).toBeLessThanOrEqual(Math.ceil(high.instances * 0.6));
    expect(low.draws).toBeLessThan(high.draws * 0.65);
  });
});

describe('code-built map clearance', () => {
  it('keeps every district prop off the time road and away from the buildings', () => {
    const mats = createExploreMaterials(true);
    const map = buildCodeMap(new Group(), defaultExploreMapRow.zones, [town.curve], defaultExploreMapRow.props, feet, mats, false);
    mats.dispose();
    const kinds = ['houses', 'trees', 'blobs', 'rocks', 'tufts', 'flowers'] as const;
    for (const plan of map.plans)
      for (const k of kinds)
        for (const s of plan[k]) {
          expect(distToPolyline(s.x, s.z, town.curve)).toBeGreaterThanOrEqual(1.6);
          for (const f of feet) expect(Math.hypot(s.x - f[0], s.z - f[1])).toBeGreaterThanOrEqual(2.5);
        }
  });
});
