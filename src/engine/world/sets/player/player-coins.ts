import { Group } from 'three';

import { beatWindow } from '../../../stages/beat-window';
import { POP_COINS } from '../../../stages/player/player-group';
import { buildCoinMesh } from '../press-start/build-coin-mesh';

type PopCoin = { mesh: Group; at: number; dx: number; out: number };

/** Coins that spring from the board top as the bar fills. */
export function buildPlayerPopCoins(): {
  root: Group;
  tick(t: number, speed?: number): void;
  dispose(): void;
} {
  const root = new Group();
  root.name = 'board-coins';
  const coins: PopCoin[] = POP_COINS.map((c) => {
    const mesh = buildCoinMesh();
    mesh.visible = false;
    root.add(mesh);
    return { mesh, at: c.at, dx: c.dx * 0.08, out: 0 };
  });
  const tick = (t: number, speed = 0) => {
    const bar = beatWindow(t, 0.5, 1);
    const spin = speed * 3.5;
    for (const c of coins) {
      const on = bar >= c.at;
      c.mesh.visible = on;
      if (!on) {
        c.out = 0;
        continue;
      }
      c.out = Math.min(1, (bar - c.at) / 0.12 + 0.15);
      const lift = c.out;
      c.mesh.position.set(c.dx, 1.25 + lift * 0.9, 0.22 + lift * 0.35);
      c.mesh.rotation.y = c.dx * 2 + lift * 0.6 + spin;
    }
  };
  return {
    root,
    tick,
    dispose() {
      for (const c of coins) (c.mesh.userData.dispose as () => void)();
    },
  };
}