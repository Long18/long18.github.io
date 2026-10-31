import { Group } from 'three';

import { buildCoinMesh } from './build-coin-mesh';
import { PRESS_GROUPS } from './press-start-layout';
import { kickCoin, newTalkState, talkState } from './press-start-talk';

const SCALE = 0.42;
const st = newTalkState();
const at = { x: 0, y: 0, z: 0 };

/** One small coin per crowd pair, kicked from the speaker to the listener on a short arc when the schedule says so. */
export function buildPressKickCoins() {
  const root = new Group();
  root.name = 'kick-coins';
  const coins = PRESS_GROUPS.slice(0, 3).map(() => {
    const coin = buildCoinMesh();
    coin.scale.setScalar(SCALE);
    coin.visible = false;
    root.add(coin);
    return coin;
  });
  return {
    root,
    update(time: number, hiddenGroups: readonly number[]) {
      coins.forEach((coin, g) => {
        talkState(g, time, st);
        coin.visible = !hiddenGroups.includes(g) && kickCoin(st, at);
        if (!coin.visible) return;
        coin.position.set(at.x, at.y, at.z);
        coin.rotation.y = time * 6;
      });
    },
    dispose() {
      for (const coin of coins) (coin.userData.dispose as () => void)();
    },
  };
}
