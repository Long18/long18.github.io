function smoothstep(t: number): number {
  const x = Math.min(Math.max(t, 0), 1);
  return x * x * (3 - 2 * x);
}

export function scrollEased(p: number): number {
  return p + (smoothstep(p) - p) * 0.45;
}

export function featuredIndex(p: number, beats: [number, number, number]): number {
  if (p < beats[0]) return -1;
  if (p < beats[1]) return 0;
  if (p < beats[2]) return 1;
  return 2;
}

export function rigInfluenceAt(p: number, settleFrom: number): number {
  if (p <= settleFrom) return 1;
  return 1 - (p - settleFrom) / (1 - settleFrom);
}