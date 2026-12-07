-- Enhanced Insights: anon-user merge, enriched tracking, funnel analysis, session replay data

-- 1. Add merge tracking to user_attributions: when anon visitor becomes identified, link their history
ALTER TABLE public.user_attributions
  ADD COLUMN IF NOT EXISTS merged_from_visitor_id text,
  ADD COLUMN IF NOT EXISTS merged_at timestamptz;

-- Index for finding mergeable anonymous visitors
CREATE INDEX IF NOT EXISTS idx_user_attributions_merged_from
  ON public.user_attributions (merged_from_visitor_id)
  WHERE merged_from_visitor_id IS NOT NULL;

-- 2. Add session merge function: call when user signs in to link anonymous session history
CREATE OR REPLACE FUNCTION public.merge_anonymous_visitor(p_visitor_id text, p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  v_existing_attribution public.user_attributions%ROWTYPE;
BEGIN
  IF p_visitor_id IS NULL OR btrim(p_visitor_id) = '' OR p_user_id IS NULL THEN
    RETURN;
  END IF;

  -- Check if this visitor_id already has an attribution record
  SELECT * INTO v_existing_attribution
  FROM public.user_attributions
  WHERE visitor_id = p_visitor_id
  LIMIT 1;

  IF FOUND THEN
    -- Update existing attribution with user_id and mark as merged
    UPDATE public.user_attributions
    SET
      user_id = p_user_id,
      merged_from_visitor_id = p_visitor_id,
      merged_at = now(),
      last_utm_source = COALESCE(last_utm_source, v_existing_attribution.last_utm_source),
      last_utm_medium = COALESCE(last_utm_medium, v_existing_attribution.last_utm_medium),
      last_utm_campaign = COALESCE(last_utm_campaign, v_existing_attribution.last_utm_campaign),
      last_referrer = COALESCE(last_referrer, v_existing_attribution.last_referrer),
      last_landing_path = COALESCE(last_landing_path, v_existing_attribution.last_landing_path),
      last_seen_at = now()
    WHERE visitor_id = p_visitor_id;
  ELSE
    -- Create new attribution record for the newly identified user
    INSERT INTO public.user_attributions (
      user_id, visitor_id, merged_from_visitor_id, merged_at,
      first_utm_source, first_utm_medium, first_utm_campaign, first_referrer, first_landing_path, first_seen_at,
      last_utm_source, last_utm_medium, last_utm_campaign, last_referrer, last_landing_path, last_seen_at
    )
    SELECT
      p_user_id, p_visitor_id, p_visitor_id, now(),
      first_utm_source, first_utm_medium, first_utm_campaign, first_referrer, first_landing_path, first_seen_at,
      last_utm_source, last_utm_medium, last_utm_campaign, last_referrer, last_landing_path, now()
    FROM public.user_attributions
    WHERE visitor_id = p_visitor_id
    LIMIT 1;

    -- If no attribution existed, create minimal one
    IF NOT FOUND THEN
      INSERT INTO public.user_attributions (user_id, visitor_id, merged_from_visitor_id, merged_at, first_seen_at, last_seen_at)
      VALUES (p_user_id, p_visitor_id, p_visitor_id, now(), now(), now())
      ON CONFLICT (visitor_id) WHERE visitor_id IS NOT NULL DO NOTHING;
    END IF;
  END IF;

  -- Update tracking sessions: link anonymous sessions to the user
  UPDATE public.user_tracking_sessions
  SET user_id = p_user_id
  WHERE visitor_id = p_visitor_id AND user_id IS NULL;

  -- Update tracking events: link anonymous events to the user
  UPDATE public.user_tracking_events
  SET user_id = p_user_id
  WHERE visitor_id = p_visitor_id AND user_id IS NULL;

  -- Update attributions that had this visitor_id but no user_id
  UPDATE public.user_attributions
  SET user_id = p_user_id, merged_from_visitor_id = p_visitor_id, merged_at = now()
  WHERE visitor_id = p_visitor_id AND user_id IS NULL;
END;
$$;

GRANT EXECUTE ON FUNCTION public.merge_anonymous_visitor (text, uuid) TO service_role;

-- 3. Enhanced session view with merged identity info
CREATE OR REPLACE FUNCTION public.owner_insights_session_merged(p_session_id uuid)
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

  SELECT jsonb_build_object(
    'session', jsonb_build_object(
      'id', s.id,
      'visitor_id', s.visitor_id,
      'user_id', s.user_id,
      'started_at', s.started_at,
      'last_seen_at', s.last_seen_at,
      'landing_path', s.landing_path,
      'landing_referrer', s.landing_referrer,
      'entry_link', s.entry_link,
      'device_type', s.device_type,
      'locale', s.locale,
      'ip_hash', s.ip_hash,
      'user_agent_hash', s.user_agent_hash,
      'merged', s.user_id IS NOT NULL
    ),
    'events', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'id', e.id,
        'event_name', e.event_name,
        'page_path', e.page_path,
        'properties', e.properties,
        'occurred_at', e.occurred_at,
        'user_state', CASE WHEN e.user_id IS NOT NULL THEN 'authenticated' ELSE 'anonymous' END
      ) ORDER BY e.occurred_at, e.created_at), '[]'::jsonb)
      FROM public.user_tracking_events e
      WHERE e.session_id = s.id
    ),
    'attribution', (
      SELECT jsonb_build_object(
        'first_utm_source', a.first_utm_source,
        'first_utm_medium', a.first_utm_medium,
        'first_utm_campaign', a.first_utm_campaign,
        'first_referrer', a.first_referrer,
        'first_landing_path', a.first_landing_path,
        'first_seen_at', a.first_seen_at,
        'last_utm_source', a.last_utm_source,
        'last_utm_medium', a.last_utm_medium,
        'last_utm_campaign', a.last_utm_campaign,
        'last_referrer', a.last_referrer,
        'last_landing_path', a.last_landing_path,
        'last_seen_at', a.last_seen_at,
        'merged_from_visitor_id', a.merged_from_visitor_id,
        'merged_at', a.merged_at
      )
      FROM public.user_attributions a
      WHERE a.visitor_id = s.visitor_id OR a.user_id = s.user_id
      LIMIT 1
    ),
    'profile', (
      SELECT jsonb_build_object(
        'display_name', p.display_name,
        'avatar_url', p.avatar_url,
        'xp_total', p.xp_total,
        'level', p.level
      )
      FROM public.visitor_profile p
      WHERE p.user_id = s.user_id
    )
  ) INTO v_result
  FROM public.user_tracking_sessions s
  WHERE s.id = p_session_id;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_session_merged (uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_session_merged (uuid) TO authenticated;

-- 4. Funnel analysis: conversion rates between key events
CREATE OR REPLACE FUNCTION public.owner_insights_funnel(
  p_from timestamptz,
  p_to timestamptz,
  p_steps text[] DEFAULT ARRAY['session_started', 'page_view', 'gate_passed', 'stage_entered', 'stage_completed', 'project_opened', 'project_try', 'auth_signin_success']
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_steps text[] := p_steps;
  v_result jsonb;
  v_step_data jsonb[];
  v_prev_count bigint;
  i int;
  v_count bigint;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  v_step_data := '{}'::jsonb[];

  FOR i IN 1..array_length(v_steps, 1) LOOP
    IF i = 1 THEN
      -- First step: count unique visitors who did this event
      EXECUTE format(
        'SELECT count(DISTINCT visitor_id) FROM public.user_tracking_events
         WHERE event_name = %L AND occurred_at >= %L AND occurred_at < %L',
        v_steps[i], p_from, p_to
      ) INTO v_count;
      v_prev_count := v_count;
    ELSE
      -- Subsequent steps: count unique visitors who did this step AND previous step
      EXECUTE format(
        'SELECT count(DISTINCT e.visitor_id) FROM public.user_tracking_events e
         WHERE e.event_name = %L
           AND e.occurred_at >= %L AND e.occurred_at < %L
           AND e.visitor_id IN (
             SELECT DISTINCT visitor_id FROM public.user_tracking_events
             WHERE event_name = %L AND occurred_at >= %L AND occurred_at < %L
           )',
        v_steps[i], p_from, p_to, v_steps[i-1], p_from, p_to
      ) INTO v_count;
    END IF;

    v_step_data := v_step_data || jsonb_build_object(
      'step', v_steps[i],
      'count', v_count,
      'rate', CASE WHEN v_prev_count > 0 THEN round((v_count::numeric / v_prev_count) * 100, 2) ELSE 0 END,
      'drop_off', CASE WHEN v_prev_count > 0 THEN round((1 - v_count::numeric / v_prev_count) * 100, 2) ELSE 0 END
    );
    v_prev_count := v_count;
  END LOOP;

  SELECT jsonb_build_object(
    'from', p_from,
    'to', p_to,
    'steps', v_step_data
  ) INTO v_result;

  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_funnel (timestamptz, timestamptz, text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_funnel (timestamptz, timestamptz, text[]) TO authenticated;

-- 5. Cohort retention: how many users return after N days
CREATE OR REPLACE FUNCTION public.owner_insights_retention(
  p_from timestamptz,
  p_to timestamptz,
  p_cohort_size_days integer DEFAULT 7,
  p_max_periods integer DEFAULT 8
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
  v_cohorts jsonb[];
  v_cohort_start timestamptz;
  v_cohort_end timestamptz;
  v_period_start timestamptz;
  v_period_end timestamptz;
  v_cohort_visitors bigint;
  v_retained bigint;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  v_cohorts := '{}'::jsonb[];
  v_cohort_start := date_trunc('day', p_from);

  WHILE v_cohort_start < p_to LOOP
    v_cohort_end := v_cohort_start + make_interval(days => p_cohort_size_days);
    IF v_cohort_end > p_to THEN v_cohort_end := p_to; END IF;

    -- Get visitors in this cohort
    SELECT count(DISTINCT visitor_id) INTO v_cohort_visitors
    FROM public.user_tracking_sessions
    WHERE started_at >= v_cohort_start AND started_at < v_cohort_end;

    IF v_cohort_visitors > 0 THEN
      -- For each period, check retention
      DECLARE v_periods jsonb[] := '{}'::jsonb[];
      FOR period IN 0..p_max_periods - 1 LOOP
        v_period_start := v_cohort_start + make_interval(days => period * p_cohort_size_days);
        v_period_end := v_period_start + make_interval(days => p_cohort_size_days);

        SELECT count(DISTINCT e.visitor_id) INTO v_retained
        FROM public.user_tracking_events e
        WHERE e.occurred_at >= v_period_start AND e.occurred_at < v_period_end
          AND e.visitor_id IN (
            SELECT DISTINCT visitor_id FROM public.user_tracking_sessions
            WHERE started_at >= v_cohort_start AND started_at < v_cohort_end
          );

        v_periods := v_periods || jsonb_build_object(
          'period', period,
          'period_start', v_period_start,
          'period_end', v_period_end,
          'retained', v_retained,
          'rate', CASE WHEN v_cohort_visitors > 0 THEN round((v_retained::numeric / v_cohort_visitors) * 100, 2) ELSE 0 END
        );
      END LOOP;

      v_cohorts := v_cohorts || jsonb_build_object(
        'cohort_start', v_cohort_start,
        'cohort_end', v_cohort_end,
        'cohort_size', v_cohort_visitors,
        'periods', v_periods
      );
    END IF;

    v_cohort_start := v_cohort_end;
  END LOOP;

  SELECT jsonb_build_object('cohorts', v_cohorts) INTO v_result;
  RETURN v_result;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_retention (timestamptz, timestamptz, integer, integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_retention (timestamptz, timestamptz, integer, integer) TO authenticated;

-- 6. Enhanced traffic with device/locale breakdown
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
    SELECT * FROM private.insights_sessions(p_from, p_to)
  ),
  s AS (
    SELECT * FROM all_s
    WHERE (p_source IS NULL OR all_s.source = p_source)
      AND (p_campaign IS NULL OR all_s.campaign = p_campaign)
      AND (p_medium IS NULL OR all_s.medium = p_medium)
  ),
  e AS (
    SELECT ev.event_name, ev.page_path, ev.visitor_id, s.source, s.device_type, s.locale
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
    'projects_viewed', (SELECT count(DISTINCT properties->>'project_id') FROM e
      WHERE e.event_name = 'project_opened' AND e.properties ? 'project_id'),
    'avg_session_duration_sec', (
      SELECT round(avg(extract(epoch from (last_seen_at - started_at))))::int
      FROM s
      WHERE last_seen_at > started_at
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

-- 7. Real-time tracking log for admin (last N events with full context)
CREATE OR REPLACE FUNCTION public.owner_insights_live_log(
  p_limit integer DEFAULT 100,
  p_offset integer DEFAULT 0,
  p_event_name text DEFAULT NULL,
  p_visitor_id text DEFAULT NULL,
  p_user_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_rows jsonb;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN p_limit := 100; END IF;
  IF p_offset IS NULL OR p_offset < 0 THEN p_offset := 0; END IF;

  SELECT coalesce(jsonb_agg(row_data ORDER BY occurred_at DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT jsonb_build_object(
      'id', e.id,
      'session_id', e.session_id,
      'visitor_id', e.visitor_id,
      'user_id', e.user_id,
      'event_name', e.event_name,
      'page_path', e.page_path,
      'properties', e.properties,
      'occurred_at', e.occurred_at,
      'session_started_at', s.started_at,
      'session_landing_path', s.landing_path,
      'session_device_type', s.device_type,
      'session_locale', s.locale,
      'attribution_source', a.last_utm_source,
      'attribution_medium', a.last_utm_medium,
      'attribution_campaign', a.last_utm_campaign
    ) AS row_data,
    e.occurred_at
    FROM public.user_tracking_events e
    LEFT JOIN public.user_tracking_sessions s ON s.id = e.session_id
    LEFT JOIN public.user_attributions a ON a.visitor_id = e.visitor_id
    WHERE (p_event_name IS NULL OR e.event_name = p_event_name)
      AND (p_visitor_id IS NULL OR e.visitor_id = p_visitor_id)
      AND (p_user_id IS NULL OR e.user_id = p_user_id)
    ORDER BY e.occurred_at DESC
    LIMIT p_limit OFFSET p_offset
  ) scoped;

  RETURN jsonb_build_object('data', v_rows);
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_live_log (integer, integer, text, text, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_insights_live_log (integer, integer, text, text, uuid) TO authenticated;

-- 8. Visitor journey timeline (for canvas visualization)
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