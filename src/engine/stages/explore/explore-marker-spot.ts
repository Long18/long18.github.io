const PHI = 0.6180339887;

/** The map opens zoomed in this far around its centre. */
export const START_ZOOM = 1.3;

// Spots span 88 % of the window visible at START_ZOOM, so no pin starts half outside the frame.
const EDGE = (1 - 0.88 / START_ZOOM) / 2;
const lerp = (t: number) => EDGE + (1 - 2 * EDGE) * t;

/** Where marker `i` of `n` sits, as fractions of the map: rows top to bottom, golden-ratio columns. */
export function markerSpot(i: number, n: number): { x: number; y: number } {
  return { x: lerp((0.35 + i * PHI) % 1), y: lerp((i + 0.5) / n) };
}
