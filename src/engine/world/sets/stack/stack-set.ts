import {
  CircleGeometry,
  Color,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Mesh,
  MeshBasicMaterial,
  TorusGeometry,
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

const INK = '#14140f';
/** Colour per lathe point, base to floor centre: pale lip, shading down the inner wall, darkest at the floor centre. */
const SHADE = ['#e2e0d8', '#e2e0d8', '#ebe9e1', '#f3f2ec', '#f6f5f0', '#d4d1c6', '#b3afa3', '#a29e92'];

/** A bowl: outer wall, lip, sloping inside wall and a flat floor (drawn double-sided). */
function basinGeo(): LatheGeometry {
  const R = BASIN.radius;
  const pts = [
    new Vector2(0, 0),
    new Vector2(R * 0.95, 0),
    new Vector2(R, 0.1),
    new Vector2(R, BASIN.rim),
    new Vector2(R - 0.2, BASIN.rim),
    new Vector2(R - 0.45, BASIN.rim - 0.12),
    new Vector2(BASIN.floorRadius, BASIN.floor),
    new Vector2(0, BASIN.floor),
  ];
  const geo = new LatheGeometry(pts, 64);
  // Lathe vertices run point by point within each segment, so a colour per point shades the whole ring.
  const colour = new Color();
  const colors: number[] = [];
  for (let i = 0; i <= 64; i += 1) {
    for (const c of SHADE) colour.set(c).toArray(colors, colors.length);
  }
  geo.setAttribute('color', new Float32BufferAttribute(colors, 3));
  return geo;
}

export default {
  stageId: 'stack',
  build(ctx: WorldSetContext): WorldSet {
    const low = ctx.tier === 'low';
    const jelly = createJellyKit(!low);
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
    const bowlMat = new MeshBasicMaterial({ vertexColors: true, side: DoubleSide });
    const bowl = new Mesh(geo, bowlMat);
    if (jelly.outline) {
      const hull = new Mesh(geo, jelly.outline);
      hull.scale.setScalar(1 + JELLY.outline * 3);
      bowl.add(hull);
    }
    // Ink lines at the lip and where the wall meets the floor, plus a soft contact shadow on the ground.
    const inkMat = new MeshBasicMaterial({ color: INK });
    const lipGeo = new TorusGeometry(BASIN.radius - 0.1, 0.05, 6, 72);
    const lip = new Mesh(lipGeo, inkMat);
    lip.rotation.x = Math.PI / 2;
    lip.position.y = BASIN.rim;
    const footGeo = new TorusGeometry(BASIN.floorRadius, 0.025, 5, 64);
    const foot = new Mesh(footGeo, inkMat);
    foot.rotation.x = Math.PI / 2;
    foot.position.y = BASIN.floor + 0.012;
    const shadowGeo = new CircleGeometry(BASIN.radius * 1.22, 48);
    const shadowMat = new MeshBasicMaterial({ color: INK, transparent: true, opacity: 0.16, depthWrite: false });
    const shadow = new Mesh(shadowGeo, shadowMat);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.006;
    bowl.add(lip, foot);
    bowl.position.y = 0.02; // clear of the shadow disc so the base does not hatch against it
    root.add(shadow, bowl);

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
        bowlMat.dispose();
        for (const g of [lipGeo, footGeo, shadowGeo]) g.dispose();
        inkMat.dispose();
        shadowMat.dispose();
        jelly.outline?.dispose();
        for (const p of piles) p.dispose();
        root.clear();
      },
    };
  },
};