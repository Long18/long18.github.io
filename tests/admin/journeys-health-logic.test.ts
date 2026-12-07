import { describe, expect, it } from 'vitest';

import {
  buildJourneyStepLines,
  formatDurationMs,
  type StepEvent,
} from '../../src/admin/insights/journeys/journeys-logic';
import { hourBarGeometry, hourOfStart, parseHealthPayload } from '../../src/admin/insights/health/health-logic';

describe('buildJourneyStepLines', () => {
  it('measures dwell until the next page', () => {
    const events: StepEvent[] = [
      { page_path: '/', event_name: 'session_started', occurred_at: '2026-01-01T10:00:00.000Z' },
      { page_path: '/', event_name: 'gate_passed', occurred_at: '2026-01-01T10:00:04.000Z' },
      { page_path: '/stage/1', event_name: 'stage_completed', occurred_at: '2026-01-01T10:00:12.000Z' },
    ];
    const lines = buildJourneyStepLines(events);
    expect(lines[0]).toContain('/  ·  ' + formatDurationMs(12_000));
    expect(lines[1]).toContain('/stage/1');
  });
});

describe('parseHealthPayload hour bucketing', () => {
  it('requires 24 hour slots for the chart', () => {
    const hours = Array.from({ length: 24 }, (_, h) => ({
      start: `2026-01-01T${String(h).padStart(2, '0')}:00:00.000Z`,
      current: h,
      previous: 0,
    }));
    const payload = parseHealthPayload({
      hours,
      total_current: 100,
      total_previous: 80,
      top_events: [],
      allowlist_count: 10,
      silent: [],
    });
    expect(payload?.hours).toHaveLength(24);
    const bars = hourBarGeometry(payload!.hours.map((hour) => hour.current));
    expect(bars).toHaveLength(24);
    expect(bars[23].h).toBeGreaterThan(bars[0].h);
  });
});
describe('hourOfStart', () => {
  it('reads the local hour of a bucket start', () => {
    const start = new Date(2026, 0, 1, 6).toISOString();
    expect(hourOfStart(start)).toBe(6);
  });

  it('returns null for a start that is not a date', () => {
    expect(hourOfStart('')).toBeNull();
  });
});
