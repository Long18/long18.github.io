import { describe, expect, it } from 'vitest';
import {
  camelizeKeys,
  getEventDisplayName,
  getUserStateBadge,
  withTrafficDefaults,
} from '../../src/admin/insights/enhanced-format';
import type { EnhancedTrafficPayload, LiveLogPayload } from '../../src/admin/insights/enhanced-types';

describe('camelizeKeys', () => {
  it('maps the snake_case traffic RPC payload onto the camelCase type', () => {
    const data = camelizeKeys<EnhancedTrafficPayload>({
      unique_visitors: 3,
      projects_viewed: 2,
      by_source: [{ key: 'direct', value: 3 }],
    });
    expect(data.uniqueVisitors.toLocaleString('en-US')).toBe('3');
    expect(data.projectsViewed).toBe(2);
    expect(data.bySource).toEqual([{ key: 'direct', value: 3 }]);
  });

  it('keeps event property keys as sent', () => {
    const log = camelizeKeys<LiveLogPayload>({
      data: [{ event_name: 'project_opened', properties: { project_id: 'p1' } }],
    });
    expect(log.data[0].eventName).toBe('project_opened');
    expect(log.data[0].properties).toEqual({ project_id: 'p1' });
  });

  it('passes null and scalars through', () => {
    expect(camelizeKeys(null)).toBeNull();
    expect(camelizeKeys(5)).toBe(5);
  });
});

describe('display helpers', () => {
  it('names events in plain sentence case', () => {
    expect(getEventDisplayName('cta_click')).toBe('CTA click');
    expect(getEventDisplayName('page_view')).toBe('Page view');
  });

  it('labels the user state in plain text', () => {
    expect(getUserStateBadge('authenticated').label).toBe('Signed in');
    expect(getUserStateBadge('anonymous').label).toBe('Anonymous');
  });
});

describe('withTrafficDefaults', () => {
  it('reads a range with no sessions as zero, not null', () => {
    // The RPC divides by nullif(count, 0), so bounce rate and duration are null for an empty filter.
    const data = withTrafficDefaults(
      camelizeKeys<EnhancedTrafficPayload>({ sessions: 0, bounce_rate: null, avg_session_duration_sec: null }),
    );
    expect(data.bounceRate.toFixed(1)).toBe('0.0');
    expect(data.avgSessionDurationSec).toBe(0);
  });
});
