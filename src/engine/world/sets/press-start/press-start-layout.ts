/** World layout for the press-start gate set (pedestal at origin). */
export const PRESS_PEDESTAL = { radius: 1.35, height: 0.32 } as const;

/** Shallow triangle so the three bodies (about 1.4 wide at trio scale) never cut into each other. */
const TRIO_SLOTS = [
  { x: -1.05, z: 0.45 },
  { x: 0, z: -0.55 },
  { x: 1.05, z: 0.45 },
] as const;

/** Trio slots on the pedestal top (the cylinder is centred on the floor): yellow left, blue centre (back), red right. */
export function pressTrioWorld(index: 0 | 1 | 2): { x: number; z: number; y: number } {
  return { ...TRIO_SLOTS[index], y: PRESS_PEDESTAL.height / 2 };
}

/** Crowd slots behind the pedestal, nearest the trio first: an audience arc behind the stage that keeps the whole set inside a 500 px screen and clear of the trio. */
const CROWD_SLOTS = [
  { x: 2.0, z: -3.1 },
  { x: 1.5, z: -4.2 },
  { x: 0.7, z: -3.5 },
  { x: 0.4, z: -4.6 },
  { x: 2.5, z: -4.9 },
] as const;

/** Crowd slot for `rank` on one side (mirrored in x); `stagger` pushes alternate members slightly back. */
export function pressCrowdWorld(side: 'left' | 'right', rank: number, stagger: number): { x: number; z: number } {
  const slot = CROWD_SLOTS[Math.min(rank, CROWD_SLOTS.length - 1)]!;
  return { x: (side === 'left' ? -1 : 1) * slot.x, z: slot.z - stagger * 0.1 };
}
