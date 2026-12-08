/**
 * Enhanced Insights Data Fetching
 * RPC calls for funnel, retention, live log, visitor journey, and enhanced traffic
 */
import { supabaseClient } from '../supabase-client';
import { camelizeKeys, withTrafficDefaults } from './enhanced-format';
import { fetchVisitorIdentities } from './visitor-identities';
import type {
  FunnelInsightsPayload,
  RetentionInsightsPayload,
  LiveLogPayload,
  LiveLogEvent,
  VisitorJourneyPayload,
  EnhancedTrafficPayload,
  SessionMergedPayload,
} from './enhanced-types';

export type { EnhancedTrafficPayload } from './enhanced-types';
export { formatDateTime, formatRelativeTime, getEventDisplayName, getUserStateBadge, formatMetricValue } from './enhanced-format';

/**
 * Default funnel steps for the portfolio
 */
export const DEFAULT_FUNNEL_STEPS = [
  'session_started',
  'page_view',
  'gate_passed',
  'stage_entered',
  'stage_completed',
  'project_opened',
  'project_try',
  'auth_signin_success',
] as const;

export async function fetchFunnelInsights(
  from: Date,
  to: Date,
  steps: readonly string[] = DEFAULT_FUNNEL_STEPS
): Promise<FunnelInsightsPayload | null> {
  const client = supabaseClient;
  if (!client) return null;

  try {
    const { data, error } = await client.rpc('owner_insights_funnel', {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
      p_steps: steps,
    });

    if (error) {
      console.error('[EnhancedInsights] Funnel error:', error);
      return null;
    }
    return camelizeKeys<FunnelInsightsPayload>(data);
  } catch (e) {
    console.error('[EnhancedInsights] Funnel fetch failed:', e);
    return null;
  }
}

export async function fetchRetentionInsights(
  from: Date,
  to: Date,
  cohortSizeDays = 7,
  maxPeriods = 8
): Promise<RetentionInsightsPayload | null> {
  const client = supabaseClient;
  if (!client) return null;

  try {
    const { data, error } = await client.rpc('owner_insights_retention', {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
      p_cohort_size_days: cohortSizeDays,
      p_max_periods: maxPeriods,
    });

    if (error) {
      console.error('[EnhancedInsights] Retention error:', error);
      return null;
    }
    return camelizeKeys<RetentionInsightsPayload>(data);
  } catch (e) {
    console.error('[EnhancedInsights] Retention fetch failed:', e);
    return null;
  }
}

export async function fetchLiveLog(
  options: {
    limit?: number;
    offset?: number;
    eventName?: string;
    visitorId?: string;
    userId?: string;
  } = {}
): Promise<LiveLogEvent[]> {
  const client = supabaseClient;
  if (!client) return [];

  try {
    const { data, error } = await client.rpc('owner_insights_live_log', {
      p_limit: options.limit ?? 100,
      p_offset: options.offset ?? 0,
      p_event_name: options.eventName ?? null,
      p_visitor_id: options.visitorId ?? null,
      p_user_id: options.userId ?? null,
    });

    if (error) {
      console.error('[EnhancedInsights] Live log error:', error);
      return [];
    }
    return camelizeKeys<LiveLogPayload | null>(data)?.data ?? [];
  } catch (e) {
    console.error('[EnhancedInsights] Live log fetch failed:', e);
    return [];
  }
}

export async function fetchVisitorJourney(
  visitorId: string,
  limit = 500
): Promise<VisitorJourneyPayload | null> {
  const client = supabaseClient;
  if (!client || !visitorId) return null;

  try {
    const { data, error } = await client.rpc('owner_insights_visitor_journey', {
      p_visitor_id: visitorId,
      p_limit: limit,
    });

    if (error) {
      console.error('[EnhancedInsights] Visitor journey error:', error);
      return null;
    }
    const journey = camelizeKeys<VisitorJourneyPayload>(data);
    if (journey?.userId) journey.identity = (await fetchVisitorIdentities([journey.userId])).get(journey.userId) ?? null;
    return journey;
  } catch (e) {
    console.error('[EnhancedInsights] Visitor journey fetch failed:', e);
    return null;
  }
}

export async function fetchEnhancedTraffic(
  from: Date,
  to: Date,
  filters?: { source?: string; campaign?: string; medium?: string }
): Promise<EnhancedTrafficPayload | null> {
  const client = supabaseClient;
  if (!client) return null;

  try {
    const { data, error } = await client.rpc('owner_insights_traffic_enhanced', {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
      p_source: filters?.source ?? null,
      p_campaign: filters?.campaign ?? null,
      p_medium: filters?.medium ?? null,
    });

    if (error) {
      console.error('[EnhancedInsights] Enhanced traffic error:', error);
      return null;
    }
    return withTrafficDefaults(camelizeKeys<EnhancedTrafficPayload>(data));
  } catch (e) {
    console.error('[EnhancedInsights] Enhanced traffic fetch failed:', e);
    return null;
  }
}

export async function fetchSessionMerged(
  sessionId: string
): Promise<SessionMergedPayload | null> {
  const client = supabaseClient;
  if (!client) return null;

  try {
    const { data, error } = await client.rpc('owner_insights_session_merged', {
      p_session_id: sessionId,
    });

    if (error) {
      console.error('[EnhancedInsights] Session merged error:', error);
      return null;
    }
    return camelizeKeys<SessionMergedPayload>(data);
  } catch (e) {
    console.error('[EnhancedInsights] Session merged fetch failed:', e);
    return null;
  }
}
