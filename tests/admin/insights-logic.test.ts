import { describe, expect, it } from 'vitest';

import {
  defaultTrafficFilters,
  insightsRangeDates,
  parseInsightsRange,
  parseInsightsTab,
  rankBarWidth,
  trafficRpcParams,
  topCampaignKey,
} from '../../src/admin/insights/insights-helpers';

describe('parseInsightsTab', () => {
  it('defaults to traffic', () => {
    expect(parseInsightsTab(null)).toBe('traffic');
    expect(parseInsightsTab('')).toBe('traffic');
  });
  it('accepts journeys and health', () => {
    expect(parseInsightsTab('journeys')).toBe('journeys');
    expect(parseInsightsTab('health')).toBe('health');
  });
});

describe('rankBarWidth', () => {
  it('scales against the top value', () => {
    expect(rankBarWidth(50, 100)).toBe('50%');
    expect(rankBarWidth(100, 100)).toBe('100%');
  });
  it('returns 0% when there is no max', () => {
    expect(rankBarWidth(10, 0)).toBe('0%');
  });
});

describe('trafficRpcParams', () => {
  it('maps filters to RPC args', () => {
    const filters = { ...defaultTrafficFilters(), source: 'github', campaign: 'launch_v4' };
    const args = trafficRpcParams(filters);
    expect(args.p_source).toBe('github');
    expect(args.p_campaign).toBe('launch_v4');
    expect(args.p_medium).toBeNull();
    expect(new Date(args.p_to).getTime()).toBeGreaterThan(new Date(args.p_from).getTime());
  });
  it('sends null when all sources and campaigns', () => {
    const args = trafficRpcParams(defaultTrafficFilters());
    expect(args.p_source).toBeNull();
    expect(args.p_campaign).toBeNull();
  });
});

describe('topCampaignKey', () => {
  it('skips none when another campaign exists', () => {
    expect(
      topCampaignKey([
        { key: 'none', value: 100 },
        { key: 'launch_v4', value: 50 },
      ]),
    ).toBe('launch_v4');
  });
});
describe('insights range', () => {
  it('defaults to 30 days and accepts the presets', () => {
    expect(parseInsightsRange(null)).toBe('30d');
    expect(parseInsightsRange('1y')).toBe('30d');
    expect(parseInsightsRange('7d')).toBe('7d');
  });
  it('starts at local midnight and counts today as a day', () => {
    const now = new Date(2026, 11, 7, 15, 30);
    const { from, to } = insightsRangeDates('7d', now);
    expect(from).toEqual(new Date(2026, 11, 1, 0, 0));
    expect(to).toBe(now);
  });
});
