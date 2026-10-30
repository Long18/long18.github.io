const PHI = 0.6180339887;

/** The map opens at this zoom around its centre: the whole island inside the frame. */
export const START_ZOOM = 1;

// Spots keep 88 % of a 1.3x window (the old opening zoom), so they also sit inside the frame at any wider start.
const EDGE = (1 - 0.88 / 1.3) / 2;
const lerp = (t: number) => EDGE + (1 - 2 * EDGE) * t;

/** Where marker `i` of `n` sits, as fractions of the map: rows top to bottom, golden-ratio columns. */
export function markerSpot(i: number, n: number): { x: number; y: number } {
  return { x: lerp((0.35 + i * PHI) % 1), y: lerp((i + 0.5) / n) };
}
