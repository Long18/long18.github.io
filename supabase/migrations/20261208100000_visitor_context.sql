-- Visitor context: where a visit comes from (derived from the IP at the edge; the IP itself is never stored),
-- what it runs on, and the page_left event that records where a visitor stopped.

ALTER TABLE public.user_tracking_sessions
  ADD COLUMN IF NOT EXISTS country text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS network_org text,
  ADD COLUMN IF NOT EXISTS browser text,
  ADD COLUMN IF NOT EXISTS os text,
  ADD COLUMN IF NOT EXISTS viewport text,
  ADD COLUMN IF NOT EXISTS timezone text;

ALTER TABLE public.user_tracking_events DROP CONSTRAINT user_tracking_events_name_check;
ALTER TABLE public.user_tracking_events ADD CONSTRAINT user_tracking_events_name_check CHECK (
    event_name IN (
      'session_started',
      'page_view',
      'nav_click',
      'cta_click',
      'gate_passed',
      'stage_entered',
      'stage_completed',
      'stage_jumped',
      'menu_opened',
      'language_switched',
      'sound_toggled',
      'plain_offer_opened',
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
      'contact_opened',
      'contact_submitted',
      'contact_success',
      'contact_failed',
      'auth_signin_started',
      'auth_signin_success',
      'auth_signin_failed',
      'auth_signout',
      'profile_opened',
      'error_boundary_caught',
      'webgl_context_lost',
      'api_error',
      'xp_awarded',
      'level_reached',
      'page_left'
    )
  );

-- Visitor journey: the session rows now carry place, network, browser and screen.
CREATE OR REPLACE FUNCTION public.owner_insights_visitor_journey(
  p_visitor_id text,
  p_limit integer DEFAULT 500
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_visitor_id IS NULL OR btrim(p_visitor_id) = '' THEN
    RAISE EXCEPTION 'visitor_id required';
  END IF;

  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 1000 THEN p_limit := 500; END IF;

  WITH sessions AS (
    SELECT * FROM public.user_tracking_sessions
    WHERE visitor_id = p_visitor_id
    ORDER BY started_at DESC
    LIMIT 20
  ),
  events AS (
    SELECT e.*, s.started_at as session_started_at
    FROM public.user_tracking_events e
    JOIN sessions s ON s.id = e.session_id
    ORDER BY e.occurred_at
    LIMIT p_limit
  ),
  attribution AS (
    SELECT * FROM public.user_attributions
    WHERE visitor_id = p_visitor_id
    LIMIT 1
  ),
  profile AS (
    SELECT p.* FROM public.visitor_profile p
    JOIN attribution a ON a.user_id = p.user_id
    WHERE a.user_id IS NOT NULL
    LIMIT 1
  )
  SELECT jsonb_build_object(
    'visitor_id', p_visitor_id,
    'user_id', (SELECT user_id FROM attribution),
    'merged', (SELECT merged_from_visitor_id FROM attribution) IS NOT NULL,
    'merged_at', (SELECT merged_at FROM attribution),
    'profile', (SELECT jsonb_build_object(
      'display_name', display_name,
      'avatar_url', avatar_url,
      'xp_total', xp_total,
      'level', level
    ) FROM profile),
    'attribution', (SELECT jsonb_build_object(
      'first_utm_source', first_utm_source,
      'first_utm_medium', first_utm_medium,
      'first_utm_campaign', first_utm_campaign,
      'first_referrer', first_referrer,
      'first_landing_path', first_landing_path,
      'first_seen_at', first_seen_at,
      'last_utm_source', last_utm_source,
      'last_utm_medium', last_utm_medium,
      'last_utm_campaign', last_utm_campaign,
      'last_referrer', last_referrer,
      'last_landing_path', last_landing_path,
      'last_seen_at', last_seen_at
    ) FROM attribution),
    'sessions', (
      SELECT jsonb_agg(jsonb_build_object(
        'id', s.id,
        'started_at', s.started_at,
        'last_seen_at', s.last_seen_at,
        'landing_path', s.landing_path,
        'landing_referrer', s.landing_referrer,
        'entry_link', s.entry_link,
        'device_type', s.device_type,
        'locale', s.locale,
        'country', s.country,
        'city', s.city,
        'network_org', s.network_org,
        'browser', s.browser,
        'os', s.os,
        'viewport', s.viewport,
        'timezone', s.timezone,
        'event_count', (SELECT count(*) FROM events e WHERE e.session_id = s.id)
      ) ORDER BY s.started_at DESC)
      FROM sessions s
    ),
    'timeline', (
      SELECT jsonb_agg(jsonb_build_object(
        'session_id', e.session_id,
        'session_started_at', e.session_started_at,
        'event_name', e.event_name,
        'page_path', e.page_path,
        'properties', e.properties,
        'occurred_at', e.occurred_at,
        'relative_sec', round(extract(epoch from (e.occurred_at - e.session_started_at)))::int,
        'user_state', CASE WHEN e.user_id IS NOT NULL THEN 'authenticated' ELSE 'anonymous' END
      ) ORDER BY e.occurred_at)
      FROM events e
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_visitor_journey (text, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_visitor_journey (text, integer) TO authenticated;