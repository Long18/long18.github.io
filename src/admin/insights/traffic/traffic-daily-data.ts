import { supabaseClient } from '../../supabase-client';
import { parseTrafficDaily, type TrafficDaily } from './traffic-daily-logic';

export type TrafficFilters = { source?: string; campaign?: string; medium?: string };

/** The browser's time zone, so a "day" in the chart is the owner's day. */
export function localTimeZone(): string {
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/**
 * Days and places for the range. Null when the RPC is missing (the hosted project has not taken
 * migration 20261208120000 yet) or fails: the tab then shows its other cards without the chart.
 */
export async function fetchTrafficDaily(from: Date, to: Date, filters: TrafficFilters): Promise<TrafficDaily | null> {
  const client = supabaseClient;
  if (!client) return null;
  const { data, error } = await client.rpc('owner_insights_traffic_daily', {
    p_from: from.toISOString(),
    p_to: to.toISOString(),
    p_source: filters.source ?? null,
    p_campaign: filters.campaign ?? null,
    p_medium: filters.medium ?? null,
    p_tz: localTimeZone(),
  });
  if (error) {
    console.error('[Insights] Daily traffic error:', error);
    return null;
  }
  return parseTrafficDaily(data);
}
