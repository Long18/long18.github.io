/**
 * Allowlisted event names for client-side tracking: the names in the database check
 * `user_tracking_events_name_check` minus the server-only ones (tests/analytics/allowlist-db-parity.test.ts).
 * Keep in sync with supabase/functions/track-client-event/allowlist.ts
 * and supabase/snippets/event-allowlist.sql.
 * Run `node scripts/generate-event-allowlist.mjs` after changes.
 */

export const ALLOWED_TRACKING_EVENTS = [
  // Session and navigation
  'session_started',
  'page_view',
  'nav_click',
  'cta_click',
  'menu_opened',
  'plain_offer_opened',
  'page_left',

  // Experience
  'gate_passed',
  'stage_entered',
  'stage_completed',
  'stage_jumped',
  'webgl_context_lost',

  // Preferences
  'language_switched',
  'sound_toggled',

  // Works and projects
  'works_layout_changed',
  'works_filter_applied',
  'project_quick_look_opened',
  'project_opened',
  'project_section_viewed',
  'project_media_opened',
  'project_media_played',
  'project_embed_played',
  'project_link_clicked',
  'project_shared',

  // Contact
  'contact_opened',
  'contact_submitted',
  'contact_success',
  'contact_failed',

  // Account
  'auth_signin_started',
  'auth_signin_success',
  'auth_signin_failed',
  'auth_signout',
  'profile_opened',

  // Errors
  'error_boundary_caught',
  'api_error',
] as const

export type AllowedTrackingEvent = (typeof ALLOWED_TRACKING_EVENTS)[number]

export function isAllowedTrackingEventName(name: string): name is AllowedTrackingEvent {
  return ALLOWED_TRACKING_EVENTS.includes(name as AllowedTrackingEvent)
}

/** Server-only events that browsers must never send. */
export const SERVER_ONLY_EVENTS = ['xp_awarded', 'level_reached'] as const