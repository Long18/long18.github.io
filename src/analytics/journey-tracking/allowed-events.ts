/**
 * Allowlisted event names for client-side tracking.
 * Keep in sync with supabase/functions/track-client-event/allowlist.ts
 * and supabase/snippets/event-allowlist.sql.
 * Run `node scripts/generate-event-allowlist.mjs` after changes.
 */

export const ALLOWED_TRACKING_EVENTS = [
  // Session lifecycle
  'session_started',
  'session_ended',

  // Navigation
  'page_view',
  'stage_entered',
  'gate_passed',
  'stage_jumped',
  'webgl_context_lost',

  // Interaction
  'click',
  'button_click',
  'link_click',
  'project_card_click',
  'project_try_click',
  'project_play',
  'external_link_click',
  'cta_click',

  // Content engagement
  'content_section_view',
  'media_play',
  'media_pause',
  'gallery_swipe',
  'embed_interaction',

  // Consent
  'consent_banner_shown',
  'consent_choice_made',
  'consent_customize_opened',

  // Experience
  'experience_mode_toggle',
  'plain_mode_toggle',
  'reduced_motion_toggle',
  'sound_toggle',
  'language_change',

  // Errors
  'client_error',
  'resource_load_error',
] as const

export type AllowedTrackingEvent = (typeof ALLOWED_TRACKING_EVENTS)[number]

export function isAllowedTrackingEventName(name: string): name is AllowedTrackingEvent {
  return ALLOWED_TRACKING_EVENTS.includes(name as AllowedTrackingEvent)
}

/** Server-only events that browsers must never send. */
export const SERVER_ONLY_EVENTS = [
  'server_session_created',
  'server_event_received',
  'server_rate_limited',
] as const