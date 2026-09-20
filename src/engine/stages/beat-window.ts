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