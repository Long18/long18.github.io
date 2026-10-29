import { describe, expect, it } from 'vitest';
import { Group, InstancedMesh, Mesh } from 'three';

import { defaultExploreMapRow } from '../../../../src/content/explore-map-defaults';
import { explorePinUvFromIndex } from '../../../../src/content/explore-map-pin-layout';
import { buildCodeMap } from '../../../../src/engine/world/sets/explore/explore-map-mesh';
import { createExploreMaterials } from '../../../../src/engine/world/sets/explore/explore-map-materials';
import { uvToWorld } from '../../../../src/engine/world/sets/explore/explore-map-uv';

const feet = Array.from({ length: 31 }, (_, i) => {
  const { x, z } = uvToWorld(explorePinUvFromIndex(i).u, explorePinUvFromIndex(i).v);
  return [x, z] as [number, number];
});

function stats(low: boolean) {
  const mats = createExploreMaterials(!low);
  const root = new Group();
  const d = defaultExploreMapRow;
  buildCodeMap(root, d.zones, d.roads, d.props, feet, mats, low);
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
