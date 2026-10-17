import { beatWindow } from '../../../stages/beat-window';

export const PLAYER_PODIUM = { x: -1.15, z: 0.1 } as const;
export const PLAYER_BOARD = { x: 1.55, z: -0.25 } as const;
const WALK_IN = { fromX: -5.2, fromZ: 0.85, endT: 0.6 } as const;

/** Hero walk-in along the ground as local progress rises. */
export function playerHeroWorld(t: number): { x: number; z: number } {
  const w = beatWindow(t, 0, WALK_IN.endT);
  return {
    x: WALK_IN.fromX + (PLAYER_PODIUM.x - WALK_IN.fromX) * w,
    z: WALK_IN.fromZ + (PLAYER_PODIUM.z - WALK_IN.fromZ) * w,
  };
}

/** Mates trail the hero on the left. */
export function playerMateWorld(index: number, t: number, lag: number): { x: number; z: number } {
  const w = beatWindow(t, 0, WALK_IN.endT * lag);
  const baseX = WALK_IN.fromX + (PLAYER_PODIUM.x - WALK_IN.fromX) * w;
  const baseZ = WALK_IN.fromZ + (PLAYER_PODIUM.z - WALK_IN.fromZ) * w;
  return { x: baseX - (1.15 + index * 0.95) * (0.35 + w * 0.45), z: baseZ + 0.35 + index * 0.18 };
}