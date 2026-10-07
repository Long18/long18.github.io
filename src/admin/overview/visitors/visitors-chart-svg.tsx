import type { ReactNode } from 'react';

import {
  areaPolygon,
  chartPointCount,
  gridLineY,
  linePolyline,
  scaleSeries,
} from './chart-geometry';

type VisitorsChartSvgProps = {
  kind: 'area' | 'bars';
  values: number[];
  days: number;
  ariaLabel: string;
  unit?: string;
};

export function VisitorsChartSvg({ kind, values, days, ariaLabel, unit }: VisitorsChartSvgProps) {
  const n = values.length || chartPointCount(kind, days);
  const scaled = scaleSeries(values.length ? values : Array.from({ length: n }, () => 0));
  const grids = [25, 50, 75].map((p) => (
    <line key={p} className="chart__grid" x1="0" x2="600" y1={gridLineY(p)} y2={gridLineY(p)} />
  ));

  let series: ReactNode;
  if (kind === 'bars') {
    series = scaled.barRects.map((rect, i) => {
      const [x, y, w, h] = rect.split(',').map(Number);
      return (
        <rect
          key={i}
          className="chart__bar"
          x={x}
          y={y}
          width={w}
          height={h}
          rx="3"
        >
          <title>
            {unit ?? 'Week'} {i + 1}: {values[i] ?? 0}
          </title>
        </rect>
      );
    });
  } else {
    series = (
      <>
        <polygon className="chart__area" points={areaPolygon(scaled.points)} />
        <polyline className="chart__line" points={linePolyline(scaled.points)} />
      </>
    );
  }

  return (
    <svg
      className="chart"
      viewBox="0 0 600 220"
      preserveAspectRatio="none"
      role="img"
      aria-label={ariaLabel}
    >
      {grids}
      {series}
    </svg>
  );
}