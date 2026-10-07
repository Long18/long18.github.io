-- Owner Insights: aggregated traffic, journeys, tracking health, stop tracking and delete data

-- One row per session in range, with source, medium and campaign resolved from the entry link's UTM,
-- then the visitor's last-touch attribution, then the referrer host.
CREATE OR REPLACE FUNCTION private.insights_sessions(p_from timestamptz, p_to timestamptz)
RETURNS TABLE (
  id uuid,
  visitor_id text,
  user_id uuid,
  started_at timestamptz,
  landing_path text,
  device_type text,
  source text,
  medium text,
  campaign text
)
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT
    s.id,
    s.visitor_id,
    s.user_id,
    s.started_at,
    s.landing_path,
    s.device_type,
    lower(coalesce(
      nullif(substring(s.entry_link FROM '[?&]utm_source=([^&#]+)'), ''),
      a.last_utm_source,
      nullif(substring(s.landing_referrer FROM '^[a-zA-Z]+://(?:www\.)?([^/:?#]+)'), ''),
      'direct'
    )),
    lower(coalesce(
      nullif(substring(s.entry_link FROM '[?&]utm_medium=([^&#]+)'), ''),
      a.last_utm_medium,
      'none'
    )),
    lower(coalesce(
      nullif(substring(s.entry_link FROM '[?&]utm_campaign=([^&#]+)'), ''),
      a.last_utm_campaign,
      'none'
    ))
  FROM public.user_tracking_sessions s
  LEFT JOIN public.user_attributions a ON a.visitor_id = s.visitor_id
  WHERE s.started_at >= p_from AND s.started_at < p_to;
$$;

REVOKE ALL ON FUNCTION private.insights_sessions (timestamptz, timestamptz) FROM PUBLIC;

-- [{key, value}] sorted by value, at most p_limit rows.
CREATE OR REPLACE FUNCTION private.insights_rank(p_keys text[], p_limit integer DEFAULT 10)
RETURNS jsonb
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT coalesce(jsonb_agg(jsonb_build_object('key', k, 'value', n) ORDER BY n DESC, k), '[]'::jsonb)
  FROM (
    SELECT k, count(*) AS n
    FROM unnest(p_keys) AS k
    GROUP BY k
    ORDER BY count(*) DESC, k
    LIMIT p_limit
  ) ranked;
$$;

REVOKE ALL ON FUNCTION private.insights_rank (text[], integer) FROM PUBLIC;

CREATE OR REPLACE FUNCTION public.owner_insights_traffic(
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
    SELECT ev.event_name, ev.page_path, ev.visitor_id, s.source
    FROM public.user_tracking_events ev
    JOIN s ON s.id = ev.session_id
    WHERE ev.occurred_at >= p_from AND ev.occurred_at < p_to
  ),
  tried AS (
    SELECT a.first_utm_source, a.last_utm_source
    FROM public.user_attributions a
    WHERE a.visitor_id IN (SELECT e.visitor_id FROM e WHERE e.event_name = 'project_opened')
  )
  SELECT jsonb_build_object(
    'sessions', (SELECT count(*) FROM s),
    'events', (SELECT count(*) FROM e),
    'shares', (SELECT count(*) FROM e WHERE e.event_name = 'project_shared'),
    'signups', (SELECT count(*) FROM e WHERE e.event_name = 'auth_signin_success'),
    'by_source', private.insights_rank(ARRAY(SELECT s.source FROM s)),
    'by_campaign', private.insights_rank(ARRAY(SELECT s.campaign FROM s)),
    'by_page', private.insights_rank(ARRAY(SELECT e.page_path FROM e WHERE e.event_name = 'page_view')),
    'signups_by_source', private.insights_rank(
      ARRAY(SELECT e.source FROM e WHERE e.event_name = 'auth_signin_success')
    ),
    'first_touch', private.insights_rank(
      ARRAY(SELECT lower(coalesce(t.first_utm_source, 'direct')) FROM tried t)
    ),
    'last_touch', private.insights_rank(
      ARRAY(SELECT lower(coalesce(t.last_utm_source, 'direct')) FROM tried t)
    ),
    'sources', to_jsonb(ARRAY(SELECT DISTINCT all_s.source FROM all_s ORDER BY 1)),
    'campaigns', to_jsonb(ARRAY(SELECT DISTINCT all_s.campaign FROM all_s ORDER BY 1)),
    'mediums', to_jsonb(ARRAY(SELECT DISTINCT all_s.medium FROM all_s ORDER BY 1))
  )
  INTO v_result;

  RETURN v_result;
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_insights_sessions(p_limit integer DEFAULT 200)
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

  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 500 THEN
    p_limit := 200;
  END IF;

  SELECT coalesce(jsonb_agg(row_data ORDER BY started_at DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT jsonb_build_object(
      'id', s.id,
      'visitor_id', s.visitor_id,
      'user_id', s.user_id,
      'ignored', EXISTS (
        SELECT 1 FROM public.user_tracking_ignored_users i WHERE i.user_id = s.user_id
      ),
      'started_at', s.started_at,
      'landing_path', s.landing_path,
      'device_type', s.device_type,
      'source', s.source,
      'campaign', s.campaign,
      'events', (SELECT count(*) FROM public.user_tracking_events e WHERE e.session_id = s.id)
    ) AS row_data,
    s.started_at
    FROM private.insights_sessions('-infinity', 'infinity') s
    ORDER BY s.started_at DESC
    LIMIT p_limit
  ) scoped;

  RETURN v_rows;
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_insights_session_steps(p_session_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  RETURN (
    SELECT coalesce(
      jsonb_agg(
        jsonb_build_object(
          'event_name', e.event_name,
          'page_path', e.page_path,
          'occurred_at', e.occurred_at
        )
        ORDER BY e.occurred_at, e.created_at
      ),
      '[]'::jsonb
    )
    FROM public.user_tracking_events e
    WHERE e.session_id = p_session_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_insights_health()
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := date_trunc('hour', now()) + interval '1 hour';
  v_allowlist text[];
  v_result jsonb;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  -- The table's name check is the database copy of the generated allowlist.
  SELECT ARRAY(
    SELECT m[1]
    FROM regexp_matches(pg_get_constraintdef(c.oid), '''([a-z0-9_]+)''', 'g') AS m
  )
  INTO v_allowlist
  FROM pg_constraint c
  WHERE c.conname = 'user_tracking_events_name_check';

  WITH recent AS (
    SELECT e.event_name, e.occurred_at
    FROM public.user_tracking_events e
    WHERE e.occurred_at >= v_now - interval '48 hours' AND e.occurred_at < v_now
  ),
  cur AS (
    SELECT * FROM recent WHERE recent.occurred_at >= v_now - interval '24 hours'
  )
  SELECT jsonb_build_object(
    'hours', (
      SELECT jsonb_agg(
        jsonb_build_object(
          'start', v_now - make_interval(hours => 24 - h),
          'current', (
            SELECT count(*) FROM recent r
            WHERE r.occurred_at >= v_now - make_interval(hours => 24 - h)
              AND r.occurred_at < v_now - make_interval(hours => 23 - h)
          ),
          'previous', (
            SELECT count(*) FROM recent r
            WHERE r.occurred_at >= v_now - make_interval(hours => 48 - h)
              AND r.occurred_at < v_now - make_interval(hours => 47 - h)
          )
        )
        ORDER BY h
      )
      FROM generate_series(0, 23) AS h
    ),
    'total_current', (SELECT count(*) FROM cur),
    'total_previous', (SELECT count(*) FROM recent) - (SELECT count(*) FROM cur),
    'top_events', private.insights_rank(ARRAY(SELECT cur.event_name FROM cur)),
    'allowlist_count', coalesce(array_length(v_allowlist, 1), 0),
    'silent', to_jsonb(ARRAY(
      SELECT n FROM unnest(v_allowlist) AS n
      WHERE n NOT IN (SELECT cur.event_name FROM cur)
      ORDER BY n
    ))
  )
  INTO v_result;

  RETURN v_result;
END;
$$;

-- Ignored users are keyed by account: anonymous visitors cannot be stopped.
CREATE OR REPLACE FUNCTION public.owner_ignore_visitor(p_user_id uuid, p_reason text DEFAULT NULL)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  INSERT INTO public.user_tracking_ignored_users (user_id, reason)
  VALUES (p_user_id, p_reason)
  ON CONFLICT (user_id) DO NOTHING;
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_unignore_visitor(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.user_tracking_ignored_users WHERE user_id = p_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_delete_visitor_data(p_visitor_id text)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted integer;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_visitor_id IS NULL OR btrim(p_visitor_id) = '' THEN
    RAISE EXCEPTION 'visitor_id required';
  END IF;

  DELETE FROM public.user_tracking_events WHERE visitor_id = p_visitor_id;
  DELETE FROM public.user_tracking_sessions WHERE visitor_id = p_visitor_id;
  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  DELETE FROM public.user_attributions WHERE visitor_id = p_visitor_id;

  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_insights_traffic (timestamptz, timestamptz, text, text, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owner_insights_sessions (integer) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owner_insights_session_steps (uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owner_insights_health () FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owner_ignore_visitor (uuid, text) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owner_unignore_visitor (uuid) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.owner_delete_visitor_data (text) FROM PUBLIC, anon;

GRANT EXECUTE ON FUNCTION public.owner_insights_traffic (timestamptz, timestamptz, text, text, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_insights_sessions (integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_insights_session_steps (uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_insights_health () TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_ignore_visitor (uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_unignore_visitor (uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_delete_visitor_data (text) TO authenticated;
