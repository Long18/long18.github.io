export function beatWindow(t: number, start: number, end: number): number {
  if (end === start) return t >= start ? 1 : 0;
  return Math.min(1, Math.max(0, (t - start) / (end - start)));
}

export function beatActive(t: number, start: number, end: number): boolean {
  return t >= start && t < end;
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
