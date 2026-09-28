/** Relative luminance of #rrggbb (sRGB, WCAG-style). */
export function hexRelativeLuminance(hex: string): number {
  const raw = hex.replace('#', '');
  const full =
    raw.length === 3
      ? raw
          .split('')
          .map((c) => c + c)
          .join('')
      : raw;
  const n = Number.parseInt(full, 16);
  const chan = (v: number) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const r = chan((n >> 16) & 255);
  const g = chan((n >> 8) & 255);
  const b = chan(n & 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Prototype gate: dark ink scene; pale frost is a post overlay (~0.4 mix), not a second white plane.
 * At scrub t=0 the built backdrop must stay near ink luminance (below this cap).
 */
export const PRESS_START_BACKDROP_LUMINANCE_MAX = 0.12;