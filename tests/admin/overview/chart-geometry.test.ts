import { describe, expect, it } from 'vitest';

import {
  areaPolygon,
  chartPointCount,
  gridLineY,
  linePolyline,
  scaleSeries,
} from '../../../src/admin/overview/visitors/chart-geometry';

describe('chart geometry', () => {
  it('sizes bar buckets from period days', () => {
    expect(chartPointCount('bars', 30)).toBe(4);
    expect(chartPointCount('area', 7)).toBe(7);
  });

  it('scales values into bounded y coordinates', () => {
    const scaled = scaleSeries([0, 10, 5]);
    expect(scaled.points.every((p) => p.y >= 10 && p.y <= 210)).toBe(true);
    expect(linePolyline(scaled.points)).toContain(',');
    expect(areaPolygon(scaled.points)).toMatch(/^0,210 /);
  });

  it('places grid lines on quarter marks', () => {
    expect(gridLineY(50)).toBe(110);
  });
});