import { Group } from 'three';

import { buildStackCoin } from '../stack/stack-coin-mesh';
import { orbitPose } from './player-orbit-pose';

/** The hero's top skills as coins circling it like equipment. */
export function buildPlayerOrbit(names: readonly string[], outline: boolean) {
  const root = new Group();
  root.name = 'skill-orbit';
  const coins = names.map((name) => {
    const coin = buildStackCoin(name, outline);
    coin.root.rotation.x = Math.PI / 2; // stands the disc on its edge, face along +z
    const pivot = new Group();
    pivot.add(coin.root);
    root.add(pivot);
    return { pivot, coin };
  });
  return {
    root,
    tick(t: number, time: number) {
      coins.forEach(({ pivot }, i) => {
        const p = orbitPose(i, coins.length, t, time);
        pivot.visible = p.scale > 0.01;
        pivot.position.set(p.x, p.y, p.z);
        pivot.rotation.y = p.yaw;
        pivot.scale.setScalar(p.scale);
      });
    },
    dispose() {
      for (const { coin } of coins) coin.dispose();
    },
  };
}
