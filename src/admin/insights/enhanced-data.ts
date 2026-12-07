/**
 * Enhanced Insights Data Fetching
 * RPC calls for funnel, retention, live log, visitor journey, and enhanced traffic
 */
import { supabaseClient } from '../supabase-client';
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
    return data as FunnelInsightsPayload;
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
    return data as RetentionInsightsPayload;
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
    return (data as LiveLogPayload)?.data ?? [];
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
    return data as VisitorJourneyPayload;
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
    return data as EnhancedTrafficPayload;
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
    return data as SessionMergedPayload;
  } catch (e) {
    console.error('[EnhancedInsights] Session merged fetch failed:', e);
    return null;
  }
}

/**
 * Format date for display
 */
export function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

/**
 * Format relative time (e.g., "2h 30m ago")
 */
export function formatRelativeTime(iso: string): string {
  try {
    const diff = Date.now() - new Date(iso).getTime();
    if (diff < 60_000) return 'just now';
    if (diff < 3_600_000) return `${Math.floor(diff / 60_000)}m ago`;
    if (diff < 86_400_000) return `${Math.floor(diff / 3_600_000)}h ago`;
    return `${Math.floor(diff / 86_400_000)}d ago`;
  } catch {
    return iso;
  }
}

/**
 * Get event display name with emoji
 */
export function getEventDisplayName(eventName: string): string {
  const eventEmoji: Record<string, string> = {
    session_started: '🟢',
    page_view: '📄',
    nav_click: '🔗',
    cta_click: '🎯',
    gate_passed: '🚪',
    stage_entered: '🎬',
    stage_completed: '✅',
    stage_jumped: '⏭️',
    menu_opened: '☰',
    language_switched: '🌐',
    sound_toggled: '🔊',
    plain_offer_opened: '📖',
    works_layout_changed: '📐',
    works_filter_applied: '🔍',
    project_quick_look_opened: '👁️',
    project_opened: '📁',
    project_section_viewed: '📖',
    project_media_opened: '🖼️',
    project_media_played: '▶️',
    project_embed_played: '🎮',
    project_link_clicked: '🔗',
    project_shared: '📤',
    contact_opened: '📧',
    contact_submitted: '📨',
    contact_success: '✅',
    contact_failed: '❌',
    auth_signin_started: '🔐',
    auth_signin_success: '🎉',
    auth_signin_failed: '❌',
    auth_signout: '👋',
    profile_opened: '👤',
    error_boundary_caught: '💥',
    webgl_context_lost: '🖥️',
    api_error: '⚠️',
    xp_awarded: '⭐',
    level_reached: '🆙',
  };
  return `${eventEmoji[eventName] ?? '📍'} ${eventName.replace(/_/g, ' ')}`;
}

/**
 * Get user state badge
 */
export function getUserStateBadge(userState: 'anonymous' | 'authenticated'): { label: string; className: string } {
  if (userState === 'authenticated') {
    return { label: '👤 Authenticated', className: 'badge-authenticated' };
  }
  return { label: '👻 Anonymous', className: 'badge-anonymous' };
}

/**
 * Format metric value with commas
 */
export function formatMetricValue(n: number): string {
  return n.toLocaleString('en-US');
}