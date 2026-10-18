import { Group } from 'three';

import { beatWindow } from '../../../stages/beat-window';
import { POP_COINS } from '../../../stages/player/player-group';
import { PLAYER_BOARD_LIFT } from './player-layout';
import { buildCoinMesh } from '../press-start/build-coin-mesh';

const BOARD_TOP = 1.02;
const FLOOR_Y = -PLAYER_BOARD_LIFT + 0.07; // board-local height of the ground, coins lie flat on it
const FRONT_Z = 0.95;

type PopCoin = { mesh: Group; at: number; landX: number; landZ: number; landY: number; out: number };

/** Coins arc from the board crest and drop flat on the ground in front of it as the bar fills. */
export function buildPlayerPopCoins(): {
  root: Group;
  tick(t: number, speed?: number): void;
  dispose(): void;
} {
  const root = new Group();
  root.name = 'board-coins';
  const coins: PopCoin[] = POP_COINS.map((c, i) => {
    const mesh = buildCoinMesh();
    mesh.visible = false;
    root.add(mesh);
    // A loose fan of flat coins at the board's foot: alternate rows so neighbours overlap like a heap.
    const landX = (i - (POP_COINS.length - 1) / 2) * 0.45 + 0.3;
    return { mesh, at: c.at, landX, landZ: FRONT_Z + (i % 2) * 0.5, landY: FLOOR_Y + (i % 2) * 0.07, out: 0 };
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
      c.out = Math.min(1, (bar - c.at) / 0.22);
      const lift = Math.sin(Math.min(1, c.out * 1.6) * Math.PI) * 0.9;
      const y = BOARD_TOP + 0.05 + (c.landY - BOARD_TOP - 0.05) * c.out * c.out;
      c.mesh.position.set(c.landX * c.out, y + lift * (1 - c.out), 0.06 + (c.landZ - 0.06) * c.out);
      c.mesh.rotation.x = c.out < 1 ? Math.PI / 2 * (1 - c.out) : 0;
      c.mesh.rotation.y = c.landX * 1.8 + c.out * 0.4 + spin;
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