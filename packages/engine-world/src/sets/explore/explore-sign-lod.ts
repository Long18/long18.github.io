/** Sign size factors: full board, a small chip (a coloured tag where the board would be), or nothing. */
export const SIGN_FULL = 1;
export const SIGN_CHIP = 0.3;
export const SIGN_HIDDEN = 0;
/** Overlap, as a share of the smaller rect, that two kept signs may have. */
export const SIGN_OVERLAP_MAX = 0.1;

export type SignRect = { x: number; y: number; w: number; h: number };

/** Overlap area of two centred rects as a share of the smaller one. */
export function overlapShare(a: SignRect, b: SignRect): number {
  const ox = Math.min(a.x + a.w / 2, b.x + b.w / 2) - Math.max(a.x - a.w / 2, b.x - b.w / 2);
  const oy = Math.min(a.y + a.h / 2, b.y + b.h / 2) - Math.max(a.y - a.h / 2, b.y - b.h / 2);
  if (ox <= 0 || oy <= 0) return 0;
  return (ox * oy) / Math.min(a.w * a.h, b.w * b.h);
}

const clash = (r: SignRect, f: number, kept: SignRect[], keptF: number[]) => {
  const w = r.w * f;
  const h = r.h * f;
  for (let i = 0; i < kept.length; i += 1) {
    const k = kept[i]!;
    if (overlapShare({ x: r.x, y: r.y, w, h }, { x: k.x, y: k.y, w: k.w * keptF[i]!, h: k.h * keptF[i]! }) > SIGN_OVERLAP_MAX) return true;
  }
  return false;
};

/**
 * Narrow-screen declutter: walk the signs in priority order (first = most important); each keeps its full board if it
 * clears the ones already kept and the `fixed` rects (year plates), else shrinks to a chip, else hides. `rects` are full-size board rects in screen px.
 * Returns one size factor per rect. Pure.
 */
export function declutterSigns(rects: readonly SignRect[], priority: readonly number[], fixed: readonly SignRect[] = []): number[] {
  const out = rects.map(() => SIGN_HIDDEN);
  const kept: SignRect[] = [...fixed];
  const keptF: number[] = fixed.map(() => 1);
  for (const i of priority) {
    const r = rects[i]!;
    const f = [SIGN_FULL, SIGN_CHIP].find((s) => !clash(r, s, kept, keptF)) ?? SIGN_HIDDEN;
    out[i] = f;
    if (f > 0) {
      kept.push(r);
      keptF.push(f);
    }
  }
  return out;
}
