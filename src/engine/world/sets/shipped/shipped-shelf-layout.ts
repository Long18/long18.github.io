/** World layout for the shipped shelf set (origin at shelf centre). */
export const SHELF = {
  y: 1.35,
  z: 0,
  boardH: 0.95,
  boardW: 0.72,
  pitch: 1.05,
  crowdZ: 2.1,
  carryZ: 1.1,
  entryX: -5.8,
} as const;

const CROWD_PITCH = 0.74;
const CROWD_STAGGER = 0.5;

/** Plank length: the boards plus a margin, so the shelf stays as wide as its content (not a fixed full-width bar). */
export function shelfWidth(count: number): number {
  return Math.max(3.4, (Math.max(1, count) - 1) * SHELF.pitch + SHELF.boardW + 1.3);
}

/** Ground X for board `i` of `count`, evenly on the plank. */
export function shelfBoardX(i: number, count: number): number {
  const n = Math.max(1, count);
  const span = (n - 1) * SHELF.pitch;
  return -span / 2 + i * SHELF.pitch;
}

const crowdSlotX = (slot: number, count: number) => {
  const span = (count + 2) * CROWD_PITCH;
  return -span / 2 + slot * CROWD_PITCH;
};

const crowdSlotZ = (slot: number) => SHELF.crowdZ + (slot % 2) * CROWD_STAGGER;
const carrierSlot = (i: number, count: number) => (i < Math.floor(count / 2) ? i : i + 3);

/** Crowd row along X: carriers and three leaners share one line in front of the shelf; the leaners take the middle slots. */
export function shippedCrowdX(i: number, count: number): number {
  return crowdSlotX(carrierSlot(i, count), count);
}

/** Ground Z of carrier `i` in the crowd: alternate slots stand a half step nearer so neighbours do not hide each other. */
export function shippedCrowdZ(i: number, count: number): number {
  return crowdSlotZ(carrierSlot(i, count));
}

/** X of leaner `k` (0..2), in the slots the carriers leave free. */
export function shippedLeanerX(k: number, count: number): number {
  return crowdSlotX(Math.floor(count / 2) + k, count);
}

export function shippedLeanerZ(k: number, count: number): number {
  return crowdSlotZ(Math.floor(count / 2) + k);
}
