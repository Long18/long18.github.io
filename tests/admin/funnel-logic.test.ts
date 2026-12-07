import { describe, expect, it } from 'vitest';

import { funnelRows, funnelSummary } from '../../src/admin/insights/journeys/funnel-logic';

const steps = [
  { step: 'session_started', count: 12, rate: 0, dropOff: 0 },
  { step: 'page_view', count: 4, rate: 33.33, dropOff: 66.67 },
  { step: 'stage_completed', count: 0, rate: 0, dropOff: 100 },
];

describe('funnelRows', () => {
  it('sizes bars against step 1 and leaves step 1 without conversion', () => {
    const rows = funnelRows(steps);
    expect(rows.map((r) => r.width)).toEqual(['100%', '33%', '0%']);
    expect(rows[0].conversion).toBeNull();
    expect(rows[0].dropOff).toBeNull();
    expect(rows[1].conversion).toBe('33.3%');
    expect(rows[1].dropOff).toBe('66.7%');
    expect(rows[1].name).toBe('Page view');
  });
});

describe('funnelSummary', () => {
  it('reports start, completed and overall conversion', () => {
    expect(funnelSummary(steps)).toEqual({ start: 12, completed: 0, overall: '0.0%' });
    expect(funnelSummary([])).toEqual({ start: 0, completed: 0, overall: '0.0%' });
  });
});
