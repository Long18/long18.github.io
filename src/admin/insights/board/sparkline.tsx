import { sparkSegments } from './chart-logic';

const W = 100;
const H = 24;

/** The number's day-by-day shape inside its stat card; the card already says the number, so it is hidden from readers. */
export function Sparkline({ values }: { values: (number | null)[] }) {
  const segments = sparkSegments(values, W, H);
  if (values.length < 2 || segments.length === 0) return null;
  return (
    <svg className="spark" viewBox={`0 -2 ${W} ${H + 4}`} preserveAspectRatio="none" aria-hidden="true">
      {segments.map((points) => (points.length > 1 ? <polyline key={points[0]} points={points.join(' ')} /> : null))}
    </svg>
  );
}
