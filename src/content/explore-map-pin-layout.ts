const GOLDEN_ANGLE = 2.399963229728653;
const CENTER = 0.5;
const RADIUS = 0.35;
const CLAMP_MIN = 0.12;
const CLAMP_MAX = 0.88;

function clamp01Map(uv: number): number {
  return Math.min(CLAMP_MAX, Math.max(CLAMP_MIN, uv));
}

/** Deterministic pin position for seed rows and the snapshot fixture. */
export function explorePinUvFromIndex(index: number): { u: number; v: number } {
  const angle = index * GOLDEN_ANGLE;
  return {
    u: clamp01Map(CENTER + RADIUS * Math.cos(angle)),
    v: clamp01Map(CENTER + RADIUS * Math.sin(angle)),
  };
}