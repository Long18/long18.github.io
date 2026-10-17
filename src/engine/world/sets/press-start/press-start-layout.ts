/** World layout for the press-start gate set (pedestal at origin). */
export const PRESS_PEDESTAL = { radius: 1.35, height: 0.32 } as const;

const TRIO_GAP = 1.05;

/** Trio slots on the pedestal: yellow left, blue centre, red right. */
export function pressTrioWorld(index: 0 | 1 | 2): { x: number; z: number } {
  return { x: (index - 1) * TRIO_GAP, z: 0.15 };
}

/** Crowd positions in an arc behind and beside the pedestal. */
export function pressCrowdWorld(side: 'left' | 'right', rank: number, stagger: number): { x: number; z: number } {
  const base = side === 'left' ? 2.35 : 0.85;
  const dir = side === 'left' ? 1 : -1;
  const angle = base + dir * rank * 0.24;
  const r = 3.6 + stagger * 0.25;
  return { x: Math.cos(angle) * r * 1.05, z: Math.sin(angle) * r - 1.2 };
}