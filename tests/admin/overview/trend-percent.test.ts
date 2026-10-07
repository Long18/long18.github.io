import { describe, expect, it } from 'vitest';

import { trendPercent } from '../../../src/admin/overview/visitors/trend-percent';

describe('trendPercent', () => {
  it('formats positive change', () => {
    expect(trendPercent(112, 100)).toEqual({ text: '+12%', tone: 'up' });
  });

  it('formats negative change', () => {
    expect(trendPercent(90, 100)).toEqual({ text: '-10%', tone: 'down' });
  });

  it('handles zero previous window', () => {
    expect(trendPercent(4, 0)).toEqual({ text: '+100%', tone: 'up' });
  });
});