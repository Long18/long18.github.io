function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function beatWindow(t: number, a: number, b: number): number {
  if (b === a) return t >= b ? 1 : 0;
  return clamp01((t - a) / (b - a));
}

export function beatActive(t: number, a: number, b: number): boolean {
  return t >= a && t <= b;
}

const SHIPPED_CUTS = [0.38, 0.62] as const;

export function shippedCardIndex(t: number): number {
  if (t < SHIPPED_CUTS[0]) return 0;
  if (t < SHIPPED_CUTS[1]) return 1;
  return 2;
}

export function steppedIndex(t: number, count: number, from = 0.1, to = 0.9): number {
  if (count <= 1) return 0;
  const span = to - from;
  const u = span === 0 ? 1 : Math.min(1, Math.max(0, (t - from) / span));
  const smooth = u * u * (3 - 2 * u);
  return Math.round(smooth * (count - 1));
}