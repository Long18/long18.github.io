import { beatWindow } from '../../../stages/beat-window';
import { PLAYER_PODIUM } from './player-layout';

export const ORBIT = { radius: 0.55, y: 1.8, bob: 0.08, coin: 0.4, rate: 0.7 } as const;

/** World pose of orbiting coin `i` of `n`: the ring opens from the hero as `t` rises and turns with `time`. */
export function orbitPose(i: number, n: number, t: number, time: number) {
  const open = beatWindow(t, 0.3, 0.6);
  const a = (i / n) * Math.PI * 2 + time * ORBIT.rate;
  const r = ORBIT.radius * open;
  return {
    x: PLAYER_PODIUM.x + Math.cos(a) * r,
    y: ORBIT.y + Math.sin(a * 2 + i) * ORBIT.bob,
    z: PLAYER_PODIUM.z + Math.sin(a) * r,
    /** Yaw that turns a coin standing on its face toward outside the ring. */
    yaw: Math.PI / 2 - a,
    scale: ORBIT.coin * open,
  };
}
