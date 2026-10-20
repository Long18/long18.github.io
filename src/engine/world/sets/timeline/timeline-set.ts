import { Group } from 'three';

import { timelineData } from '../../../stages/timeline/timeline-snapshot-data';
import { signMark } from '../../../stages/timeline/timeline-vars';
import { createJellyKit } from '../../actors/jelly-kit';
import type { WorldSet, WorldSetContext } from '../world-set';
import { buildRoadMesh } from './timeline-road-mesh';
import { buildRoadsideMesh } from './timeline-roadside-mesh';
import { buildSignMesh } from './timeline-sign-mesh';

const factory = {
  stageId: 'timeline',
  build(ctx: WorldSetContext): WorldSet {
    const low = ctx.tier === 'low';
    const kit = createJellyKit(!low);
    const root = new Group();
    const parts: Array<{ dispose(): void }> = [kit];
    const road = buildRoadMesh(kit);
    const side = buildRoadsideMesh(kit);
    parts.push(road, side);
    root.add(road.group, side.group);
    const signs: Group[] = [];
    const { years } = timelineData(ctx.snapshot);
    const n = years.length;
    years.forEach((year, i) => {
      const sign = buildSignMesh(kit, year, signMark(i, n));
      parts.push(sign);
      root.add(sign.group);
      signs.push(sign.group);
    });
    return {
      root,
      update(_t, _time, _hold, speed = 0) {
        const stir = speed * 0.05;
        signs.forEach((g, i) => {
          g.rotation.z = stir * (i % 2 ? -1 : 1);
        });
      },
      dispose() {
        for (const p of parts) p.dispose();
        root.clear();
      },
    };
  },
};

export default factory;