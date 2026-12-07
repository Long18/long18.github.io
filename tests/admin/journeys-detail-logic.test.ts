import { describe, expect, it } from 'vitest';

import { shortId, sortSteps, stepsDurationMs, type StepEvent } from '../../src/admin/insights/journeys/journeys-logic';

const steps: StepEvent[] = [
  { page_path: '/b', event_name: 'gate_passed', occurred_at: '2026-01-01T10:01:30.000Z' },
  { page_path: '/', event_name: 'session_started', occurred_at: '2026-01-01T10:00:00.000Z' },
];

describe('journey detail helpers', () => {
  it('orders steps by time', () => {
    expect(sortSteps(steps).map((s) => s.page_path)).toEqual(['/', '/b']);
  });

  it('measures the span from first to last step', () => {
    expect(stepsDurationMs(steps)).toBe(90_000);
    expect(stepsDurationMs(steps.slice(0, 1))).toBe(0);
  });

  it('shortens long ids only', () => {
    expect(shortId('0123456789abcdef')).toBe('01234567');
    expect(shortId('abc')).toBe('abc');
  });
});
