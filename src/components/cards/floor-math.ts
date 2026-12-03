/**
 * Pure math for the Works card floor (no DOM, no React): cards lie on a tilted, spun floor that never ends.
 * Tilt and spin were solved from one card's edge directions and aspect ratio in the reference clip.
 */
export const TILT = 65; // degrees: how far the floor leans back
export const SPIN = 40; // degrees: how far it is turned about its normal
export const PERSPECTIVE = 4500; // px: weak, so near cards are only ~1.5x the far ones
export const CARD_W = 170;
export const CARD_H = 238;
export const CELL_W = CARD_W + 16;
export const CELL_H = CARD_H + 16;

const RAD = Math.PI / 180;
const COS_T = Math.cos(TILT * RAD);
const COS_S = Math.cos(SPIN * RAD);
const SIN_S = Math.sin(SPIN * RAD);

/** Screen-space drag to floor-space pan: undo the tilt's foreshortening, then the spin. */
export function toFloor(dx: number, dy: number): [number, number] {
  const qy = dy / COS_T;
  return [dx * COS_S + qy * SIN_S, -dx * SIN_S + qy * COS_S];
}

/** Stable 0..1 noise for a cell, so a card always looks the same however far you wander. */
export function cellHash(x: number, y: number): number {
  let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const mod = (a: number, n: number) => ((a % n) + n) % n;

/** Step through a list with wrap-around; an empty list stays at 0. */
export const stepIndex = (at: number, by: number, count: number): number => (count ? mod(at + by, count) : 0);

/** Controls label, e.g. `3 / 12`. */
export const positionLabel = (at: number, count: number): string => (count ? `${at + 1} / ${count}` : '0 / 0');

/** Which project lies in a cell. The steps are coprime to the usual counts, so neighbours differ. */
export function itemIndex(x: number, y: number, count: number): number {
  return count ? mod(x * 5 + y * 11, count) : 0;
}

export type Cell = { x: number; y: number; depth: number };

/** The cells to keep in the DOM: a screen-aligned window (more depth ahead than behind) mapped back onto the grid. */
export function visibleCells(cx: number, cy: number, width: number, height: number): Cell[] {
  const halfWide = 950 * Math.max(1, width / 1290);
  const far = 1600 * Math.max(1, height / 700);
  const near = 850;
  const cells: Cell[] = [];
  for (let y = cy - 14; y <= cy + 14; y++) {
    for (let x = cx - 14; x <= cx + 14; x++) {
      const dx = (x - cx) * CELL_W;
      const dy = (y - cy) * CELL_H;
      const across = dx * COS_S - dy * SIN_S;
      const depth = dx * SIN_S + dy * COS_S; // positive = nearer the camera
      if (Math.abs(across) < halfWide && depth > -far && depth < near) cells.push({ x, y, depth });
    }
  }
  return cells;
}

/** The entry wave: cards nearest the camera fall first, with a little noise. Milliseconds. */
export function introDelay(depth: number, noise: number): number {
  return 120 + ((850 - depth) / CELL_H) * 55 + noise * 260;
}

/** Only the nearer cards animate in: the far ones are a few pixels tall and not worth the layers. */
export const INTRO_FAR_LIMIT = -1100;

/** Whether a card plays the entry wave (stand, then fall). A floor that reels (the Explorer) never does. */
export const fallsIn = (intro: boolean, calm: boolean, reels: boolean, depth: number): boolean =>
  intro && !calm && !reels && depth > INTRO_FAR_LIMIT;

const RANKS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'] as const;
export const rankOf = (index: number): string => RANKS[mod(index, RANKS.length)];

/** Suit by category order. */
export const SUITS = ['spade', 'heart', 'diamond', 'club'] as const;
export type Suit = (typeof SUITS)[number];
export const suitOf = (categoryIndex: number): Suit => SUITS[mod(categoryIndex, SUITS.length)];

/** A card is 5:7. An image much taller than that folds into 2 or 3 panels, each close to a card's shape. */
const CARD_RATIO = 5 / 7;
export function foldPanels(width: number | null | undefined, height: number | null | undefined): 1 | 2 | 3 {
  if (!width || !height) return 1;
  const ratio = width / height;
  if (ratio >= 0.55) return 1;
  return Math.min(3, Math.max(2, Math.round(CARD_RATIO / ratio))) as 2 | 3;
}

/** Where the opened card sits, as a fraction of the viewport height (a little above the middle, room for the buttons). */
export const ANCHOR_Y = 0.44;

export type ScreenRect = { left: number; top: number; width: number; height: number };

/**
 * Transforms that fly a floor card to the middle of the screen. `from` leaves it lying where it is (tilted, spun,
 * foreshortened); `to` stands it up facing the camera. The element sits centred at `anchorY` of the viewport, and a
 * folded leaflet (`panels - 1` extra panels hanging to the right) is shifted left so the whole sheet is centred.
 */
export function flyTransforms(rect: ScreenRect, view: { width: number; height: number }, anchorY: number, panels = 1) {
  const centre = { x: view.width / 2, y: view.height * anchorY };
  const apparent = rect.width / (CARD_W * COS_S + CARD_H * SIN_S); // the card's scale at its floor position
  const fit = Math.min((0.6 * view.height) / CARD_H, (0.78 * view.width) / (CARD_W * panels), 3);
  const shift = (-(panels - 1) * CARD_W * fit) / 2;
  const dx = rect.left + rect.width / 2 - centre.x;
  const dy = rect.top + rect.height / 2 - centre.y;
  return {
    from: `translate3d(${dx}px,${dy}px,0) rotateX(${TILT}deg) rotateZ(${SPIN}deg) scale(${apparent})`,
    to: `translate3d(${shift}px,0,0) rotateX(0deg) rotateZ(0deg) scale(${fit})`,
  };
}

/** The explorer's reel: the floor spins past `cells` cards and stops square on one, counting from the nearest card now. */
export function reelTarget(y: number, cells: number): number {
  return (Math.round(y / CELL_H) + cells) * CELL_H;
}

/** Ease-out cubic over 0..1: fast at the start like a reel, slow into the last card. */
export function reelEase(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return 1 - (1 - c) ** 3;
}

/** Floor position `t` (0..1) of the way from `from` to `to` on the reel. */
export const reelPosition = (from: number, to: number, t: number): number => from + (to - from) * reelEase(t);
