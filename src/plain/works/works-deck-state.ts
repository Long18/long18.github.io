/** Pure deck math (Port works.js): one card on top, three peeking behind, wrap around. */

export type DeckDepth = '0' | '1' | '2' | '3' | 'hidden';

export function deckDepth(index: number, at: number, count: number): DeckDepth {
  const depth = (index - at + count) % count;
  return depth < 4 ? (String(depth) as DeckDepth) : 'hidden';
}

export function deckZ(index: number, at: number, count: number): number {
  return 10 - Math.min((index - at + count) % count, 9);
}

export function deckStep(at: number, by: number, count: number): number {
  return count ? (at + by + count) % count : 0;
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Card corner label, e.g. `03 / 12`. */
export function deckCardPos(index: number, count: number): string {
  return `${pad(index + 1)} / ${pad(count)}`;
}

/** Controls label, e.g. `3 / 12`. */
export function deckPosition(at: number, count: number): string {
  return count ? `${at + 1} / ${count}` : '0 / 0';
}

/** A horizontal swipe over 60px steps (left = next); anything shorter is a tap that flips. */
export function deckGesture(dx: number): 1 | -1 | 'flip' {
  if (Math.abs(dx) > 60) return dx < 0 ? 1 : -1;
  return 'flip';
}
