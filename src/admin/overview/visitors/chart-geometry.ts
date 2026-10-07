const CHART_W = 600;
const CHART_H = 200;
const CHART_BASELINE = CHART_H + 10;

export function chartPointCount(kind: 'area' | 'bars', days: number): number {
  if (kind === 'bars') return Math.max(4, Math.round(days / 7));
  return Math.max(1, days);
}

export function scaleSeries(values: number[]): { max: number; points: { x: number; y: number }[]; barRects: string[] } {
  const n = values.length;
  const max = Math.max(...values, 0) * 1.15 || 1;
  const step = CHART_W / Math.max(n - 1, 1);
  const y = (v: number) => CHART_H - (v / max) * CHART_H + 10;
  const points = values.map((v, i) => ({ x: i * step, y: y(v) }));
  const bw = (CHART_W / n) * 0.6;
  const barRects = values.map((v, i) => {
    const x = (CHART_W / n) * i + (CHART_W / n - bw) / 2;
    const top = y(v);
    const height = CHART_BASELINE - top;
    return `${x},${top},${bw},${height}`;
  });
  return { max, points, barRects };
}

export function areaPolygon(points: { x: number; y: number }[]): string {
  if (points.length === 0) return '';
  const pts = points.map((p) => `${p.x},${p.y}`).join(' ');
  return `0,${CHART_BASELINE} ${pts} ${CHART_W},${CHART_BASELINE}`;
}

export function linePolyline(points: { x: number; y: number }[]): string {
  return points.map((p) => `${p.x},${p.y}`).join(' ');
}

export function gridLineY(percent: number): number {
  return (CHART_H * percent) / 100 + 10;
}