-- Traffic by day (in the owner's time zone) and by place, for the Insights Traffic chart,
-- the stat-card trend lines and the "Where visitors are" card. Same filters and window as
-- owner_insights_traffic_enhanced. Every day in the window is returned, zero days included,
-- so a portfolio's quiet days read as quiet instead of disappearing from the chart.
CREATE OR REPLACE FUNCTION public.owner_insights_traffic_daily(
  p_from timestamptz,
  p_to timestamptz,
  p_source text DEFAULT NULL,
  p_campaign text DEFAULT NULL,
  p_medium text DEFAULT NULL,
  p_tz text DEFAULT 'UTC'
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tz text := p_tz;
  v_result jsonb;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_from IS NULL OR p_to IS NULL OR p_to <= p_from OR p_to - p_from > interval '400 days' THEN
    RAISE EXCEPTION 'invalid range' USING ERRCODE = '22023';
  END IF;

  -- An unknown zone name would raise inside AT TIME ZONE; count in UTC instead.
  IF v_tz IS NULL OR NOT EXISTS (SELECT 1 FROM pg_timezone_names WHERE name = v_tz) THEN
    v_tz := 'UTC';
  END IF;

  WITH s AS (
    SELECT i.id, i.visitor_id, i.started_at, st.last_seen_at, st.country, st.city,
           (i.started_at AT TIME ZONE v_tz)::date AS day,
           NOT EXISTS (
             SELECT 1 FROM public.user_tracking_events ev
             WHERE ev.session_id = i.id AND ev.event_name <> 'session_started'
           ) AS bounced
    FROM private.insights_sessions(p_from, p_to) AS i
    JOIN public.user_tracking_sessions st ON st.id = i.id
    WHERE (p_source IS NULL OR i.source = p_source)
      AND (p_campaign IS NULL OR i.campaign = p_campaign)
      AND (p_medium IS NULL OR i.medium = p_medium)
  ),
  days AS (
    SELECT d::date AS day
    FROM generate_series(
      (p_from AT TIME ZONE v_tz)::date,
      ((p_to - interval '1 microsecond') AT TIME ZONE v_tz)::date,
      interval '1 day'
    ) AS d
  ),
  per_day AS (
    SELECT days.day,
           count(s.id) AS sessions,
           count(DISTINCT s.visitor_id) AS visitors,
           count(s.id) FILTER (WHERE s.bounced) AS bounces,
           round(avg(extract(epoch FROM (s.last_seen_at - s.started_at)))
             FILTER (WHERE s.last_seen_at > s.started_at))::int AS avg_duration_sec
    FROM days
    LEFT JOIN s ON s.day = days.day
    GROUP BY days.day
  )
  SELECT jsonb_build_object(
    'time_zone', v_tz,
    'days', coalesce(
      (SELECT jsonb_agg(jsonb_build_object(
         'day', to_char(per_day.day, 'YYYY-MM-DD'),
         'sessions', per_day.sessions,
         'visitors', per_day.visitors,
         'bounces', per_day.bounces,
         'avg_duration_sec', per_day.avg_duration_sec
       ) ORDER BY per_day.day) FROM per_day),
      '[]'::jsonb
    ),
    'located', (SELECT count(*) FROM s WHERE s.country IS NOT NULL),
    'by_country', private.insights_rank(ARRAY(SELECT s.country FROM s WHERE s.country IS NOT NULL), 50),
    'by_city', private.insights_rank(
      ARRAY(SELECT s.city || ', ' || s.country FROM s WHERE s.city IS NOT NULL AND s.country IS NOT NULL),
      10
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_traffic_daily (timestamptz, timestamptz, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_traffic_daily (timestamptz, timestamptz, text, text, text, text) TO authenticated;
