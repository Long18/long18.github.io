/** Display formatters for the enhanced insights views. */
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
/**
 * The enhanced RPCs return snake_case keys; the payload types are camelCase.
 * `properties` holds raw event data, so its keys are kept as sent.
 */
export function camelizeKeys<T>(value: unknown): T {
  if (Array.isArray(value)) return value.map((item) => camelizeKeys(item)) as T;
  if (value === null || typeof value !== 'object') return value as T;
  const out: Record<string, unknown> = {};
  for (const [key, inner] of Object.entries(value)) {
    const camel = key.replace(/_([a-z0-9])/g, (_, c: string) => c.toUpperCase());
    out[camel] = key === 'properties' ? inner : camelizeKeys(inner);
  }
  return out as T;
}
