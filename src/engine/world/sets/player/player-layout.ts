import { beatWindow } from '../../../stages/beat-window';

export const PLAYER_PODIUM = { x: 0.35, z: 0.05 } as const;
export const PLAYER_BOARD = { x: 2.2, z: -0.2 } as const;
/** The board is modelled around its own centre (2.05 tall); lifted by this much it stands on the ground. */
export const PLAYER_BOARD_LIFT = 1.025;
/** The profile board is drawn larger than the old YRS board so its stats read at phone width. */
export const PLAYER_BOARD_SCALE = 1.2;
const WALK_IN = { fromX: -2.3, fromZ: 0.75, endT: 0.6 } as const;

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
  return { x: baseX - (1.15 + index * 0.95) * (0.4 + w * 0.3), z: baseZ + 0.35 + index * 0.18 };
}
/** The hand's clip plays over the walk-in window, so it lands as the board starts to paint. */
export const playerHandProgress = (t: number): number => beatWindow(t, 0, WALK_IN.endT);
