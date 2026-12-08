/** Top of a count chart and its gridlines. Small counts stay small: one visit is a full bar on a scale of 1. */
export function chartScale(maxValue: number): { max: number; ticks: number[] } {
  if (maxValue <= 1) return { max: 1, ticks: [0, 1] };
  let max: number;
  if (maxValue <= 10) {
    // Even tops keep the middle line on a whole number.
    max = Math.ceil(maxValue / 2) * 2;
  } else {
    const power = 10 ** Math.floor(Math.log10(maxValue));
    max = ([1, 2, 5, 10].map((m) => m * power).find((top) => top >= maxValue) ?? 10 * power);
  }
  return { max, ticks: [0, max / 2, max] };
}

/** Which columns get a date under them: every day of a week, else the first, the middle and the last. */
export function axisIndexes(count: number): number[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i);
  return [0, Math.floor(count / 2), count - 1];
}

const round = (n: number) => Math.round(n * 10) / 10;

/** Polyline points for a sparkline, split where a value is missing so a gap is not drawn as a slope. */
export function sparkSegments(values: (number | null)[], width: number, height: number): string[][] {
  const max = Math.max(0, ...values.map((v) => v ?? 0));
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  const segments: string[][] = [];
  let current: string[] = [];
  values.forEach((value, i) => {
    if (value === null) {
      if (current.length) segments.push(current);
      current = [];
      return;
    }
    const y = max > 0 ? height - (value / max) * height : height;
    current.push(`${round(i * step)},${round(y)}`);
  });
  if (current.length) segments.push(current);
  return segments;
}
