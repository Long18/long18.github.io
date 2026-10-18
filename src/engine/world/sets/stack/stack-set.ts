import {
  DoubleSide,
  Group,
  LatheGeometry,
  Mesh,
  MeshToonMaterial,
  Vector2,
} from 'three';

import { stageDataStack } from '../../../stages/stage-data';
import { coinWindows } from '../../../stages/stack/stack-vars';
import { coinSlot } from '../../../stages/stack/stack-slot';
import { createJellyKit } from '../../actors/jelly-kit';
import { JELLY } from '../../actors/jelly-kit';
import type { WorldSet, WorldSetContext } from '../world-set';
import { BASIN, basinCoinPose, stackSideX } from './stack-basin-layout';
import { buildStackCoin } from './stack-coin-mesh';

const PAPER = '#f4f3ef';

/** A bowl: outer wall, lip, sloping inside wall and a flat floor (drawn double-sided). */
function basinGeo(): LatheGeometry {
  const R = BASIN.radius;
  const pts = [
    new Vector2(0, 0),
    new Vector2(R * 0.95, 0),
    new Vector2(R, 0.1),
    new Vector2(R, BASIN.rim),
    new Vector2(R - 0.2, BASIN.rim),
    new Vector2(BASIN.floorRadius, BASIN.floor),
    new Vector2(0, BASIN.floor),
  ];
  return new LatheGeometry(pts, 48);
}

export default {
  stageId: 'stack',
  build(ctx: WorldSetContext): WorldSet {
    const low = ctx.tier === 'low';
    const jelly = createJellyKit(!low);
    const ramp = jelly.colors.yellow.gradientMap;
    jelly.body.dispose();
    jelly.head.dispose();
    jelly.arm.dispose();
    jelly.leg.dispose();
    jelly.eye.dispose();
    for (const m of Object.values(jelly.colors)) m.dispose();
    jelly.eyeMaterial.dispose();
    jelly.hull?.forEach((g) => g.dispose());
    jelly.armOutline?.dispose();

    const root = new Group();
    const geo = basinGeo();
    const bowl = new Mesh(geo, new MeshToonMaterial({ color: PAPER, gradientMap: ramp, side: DoubleSide }));
    if (jelly.outline) {
      const hull = new Mesh(geo, jelly.outline);
      hull.scale.setScalar(1 + JELLY.outline * 3);
      bowl.add(hull);
    }
    root.add(bowl);

    const coins = stageDataStack(ctx.snapshot).coins;
    const n = coins.length;
    const piles = coins.map((c, i) => {
      const mesh = buildStackCoin(c.name, !low);
      const pose = basinCoinPose(i);
      mesh.root.visible = false;
      root.add(mesh.root);
      return { ...mesh, pose, side: coinSlot(i).side };
    });

    const arc = (drop: number, from: { x: number; y: number; z: number }, to: typeof piles[0]['pose']) => {
      const u = drop;
      const lift = Math.sin(u * Math.PI) * 1.2;
      return {
        x: from.x + (to.x - from.x) * u,
        y: from.y + (to.y + lift - from.y) * u,
        z: from.z + (to.z - from.z) * u,
      };
    };

    let spin = 0;
    return {
      root,
      update(t, _time, hold = 0, speed = 0) {
        spin += speed * 0.9;
        bowl.rotation.y = spin * 0.02 + hold * 0.04;
        for (let i = 0; i < n; i += 1) {
          const pile = piles[i]!;
          const { drop } = coinWindows(t, i, n);
          if (drop <= 0) {
            pile.root.visible = false;
            continue;
          }
          pile.root.visible = true;
          const from = { x: stackSideX(pile.side), y: BASIN.dropY, z: 0 };
          const p = drop >= 1 ? pile.pose : arc(drop, from, pile.pose);
          pile.root.position.set(p.x, p.y, p.z);
          const landed = drop >= 1;
          pile.root.rotation.set(
            pile.pose.rx + (landed ? speed * 0.04 : 0),
            spin * (landed ? 0.15 : 0.4) * (i % 2 === 0 ? 1 : -1),
            pile.pose.rz,
          );
        }
      },
      dispose() {
        geo.dispose();
        (bowl.material as MeshToonMaterial).dispose();
        jelly.outline?.dispose();
        for (const p of piles) p.dispose();
        root.clear();
      },
    };
  },
};