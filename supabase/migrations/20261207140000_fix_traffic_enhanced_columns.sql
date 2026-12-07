-- owner_insights_traffic_enhanced read locale and last_seen_at from private.insights_sessions,
-- which returns neither (42703 "last_seen_at does not exist"). Read both from user_tracking_sessions.
-- Columns are named explicitly so this works whether or not insights_sessions returns locale.
CREATE OR REPLACE FUNCTION public.owner_insights_traffic_enhanced(
  p_from timestamptz,
  p_to timestamptz,
  p_source text DEFAULT NULL,
  p_campaign text DEFAULT NULL,
  p_medium text DEFAULT NULL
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

  WITH all_s AS (
    SELECT i.id, i.visitor_id, i.started_at, i.device_type, i.source, i.medium, i.campaign,
           st.locale, st.last_seen_at
    FROM private.insights_sessions(p_from, p_to) AS i
    JOIN public.user_tracking_sessions st ON st.id = i.id
  ),
  s AS (
    SELECT * FROM all_s
    WHERE (p_source IS NULL OR all_s.source = p_source)
      AND (p_campaign IS NULL OR all_s.campaign = p_campaign)
      AND (p_medium IS NULL OR all_s.medium = p_medium)
  ),
  e AS (
    SELECT ev.event_name, ev.page_path, ev.visitor_id, ev.session_id, ev.properties, s.source
    FROM public.user_tracking_events ev
    JOIN s ON s.id = ev.session_id
    WHERE ev.occurred_at >= p_from AND ev.occurred_at < p_to
  )
  SELECT jsonb_build_object(
    'sessions', (SELECT count(*) FROM s),
    'unique_visitors', (SELECT count(DISTINCT visitor_id) FROM s),
    'events', (SELECT count(*) FROM e),
    'avg_events_per_session', CASE WHEN (SELECT count(*) FROM s) > 0
      THEN round((SELECT count(*) FROM e)::numeric / (SELECT count(*) FROM s), 2)
      ELSE 0 END,
    'bounce_rate', round(
      (SELECT count(*) FROM s
       WHERE NOT EXISTS (SELECT 1 FROM e WHERE e.session_id = s.id AND e.event_name != 'session_started')
      )::numeric / nullif((SELECT count(*) FROM s), 0) * 100, 2
    ),
    'by_source', private.insights_rank(ARRAY(SELECT s.source FROM s)),
    'by_campaign', private.insights_rank(ARRAY(SELECT s.campaign FROM s)),
    'by_medium', private.insights_rank(ARRAY(SELECT s.medium FROM s)),
    'by_device', private.insights_rank(ARRAY(SELECT s.device_type FROM s WHERE s.device_type IS NOT NULL)),
    'by_locale', private.insights_rank(ARRAY(SELECT s.locale FROM s WHERE s.locale IS NOT NULL)),
    'by_page', private.insights_rank(ARRAY(SELECT e.page_path FROM e WHERE e.event_name = 'page_view')),
    'signups', (SELECT count(*) FROM e WHERE e.event_name = 'auth_signin_success'),
    'signups_by_source', private.insights_rank(
      ARRAY(SELECT e.source FROM e WHERE e.event_name = 'auth_signin_success')
    ),
    'projects_viewed', (SELECT count(DISTINCT e.properties->>'project_id') FROM e
      WHERE e.event_name = 'project_opened' AND e.properties ? 'project_id'),
    'avg_session_duration_sec', (
      SELECT round(avg(extract(epoch from (s.last_seen_at - s.started_at))))::int
      FROM s
      WHERE s.last_seen_at > s.started_at
    ),
    'sources', to_jsonb(ARRAY(SELECT DISTINCT all_s.source FROM all_s ORDER BY 1)),
    'campaigns', to_jsonb(ARRAY(SELECT DISTINCT all_s.campaign FROM all_s ORDER BY 1)),
    'mediums', to_jsonb(ARRAY(SELECT DISTINCT all_s.medium FROM all_s ORDER BY 1)),
    'devices', to_jsonb(ARRAY(SELECT DISTINCT all_s.device_type FROM all_s WHERE all_s.device_type IS NOT NULL ORDER BY 1)),
    'locales', to_jsonb(ARRAY(SELECT DISTINCT all_s.locale FROM all_s WHERE all_s.locale IS NOT NULL ORDER BY 1))
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_traffic_enhanced (timestamptz, timestamptz, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_traffic_enhanced (timestamptz, timestamptz, text, text, text) TO authenticated;
