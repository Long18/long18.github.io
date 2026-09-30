/** Canonical journey event allowlist (features/analytics §2). */
export const ALLOWED_TRACKING_EVENT_NAMES = [
  'api_error',
  'auth_signin_failed',
  'auth_signin_started',
  'auth_signin_success',
  'auth_signout',
  'contact_failed',
  'contact_opened',
  'contact_submitted',
  'contact_success',
  'cta_click',
  'error_boundary_caught',
  'gate_passed',
  'language_switched',
  'level_reached',
  'menu_opened',
  'nav_click',
  'page_view',
  'plain_offer_opened',
  'profile_opened',
  'project_embed_played',
  'project_link_clicked',
  'project_media_opened',
  'project_media_played',
  'project_opened',
  'project_quick_look_opened',
  'project_section_viewed',
  'project_shared',
  'session_started',
  'sound_toggled',
  'stage_completed',
  'stage_entered',
  'stage_jumped',
  'webgl_context_lost',
  'works_filter_applied',
  'works_layout_changed',
  'xp_awarded',
] as const;

export type AllowedTrackingEventName =
  (typeof ALLOWED_TRACKING_EVENT_NAMES)[number];

const ALLOWED_SET = new Set<string>(ALLOWED_TRACKING_EVENT_NAMES);

/** Names persisted only by the server; browsers must not send them. */
export const SERVER_ONLY_TRACKING_EVENT_NAMES = new Set<string>([
  'level_reached',
  'xp_awarded',
]);

export function isAllowedTrackingEventName(name: string): boolean {
  return ALLOWED_SET.has(name);
}

export function isClientTrackableEventName(name: string): boolean {
  return isAllowedTrackingEventName(name) && !SERVER_ONLY_TRACKING_EVENT_NAMES.has(name);
}