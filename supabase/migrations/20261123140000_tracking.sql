-- Journey tracking tables, RLS, allowlist check, owner reads, retention cleanup

CREATE TABLE public.user_tracking_sessions (
  id uuid PRIMARY KEY,
  visitor_id text NOT NULL,
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  landing_path text NOT NULL,
  landing_referrer text,
  entry_link text NOT NULL DEFAULT '/',
  device_type text,
  locale text,
  ip_hash text,
  user_agent_hash text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_tracking_sessions_visitor_not_blank CHECK (btrim(visitor_id) <> ''),
  CONSTRAINT user_tracking_sessions_landing_not_blank CHECK (btrim(landing_path) <> '')
);

CREATE TABLE public.user_tracking_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id uuid NOT NULL REFERENCES public.user_tracking_sessions (id) ON DELETE CASCADE,
  visitor_id text NOT NULL,
  user_id uuid REFERENCES auth.users (id) ON DELETE SET NULL,
  event_name text NOT NULL,
  page_path text NOT NULL,
  properties jsonb NOT NULL DEFAULT '{}'::jsonb,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_tracking_events_visitor_not_blank CHECK (btrim(visitor_id) <> ''),
  CONSTRAINT user_tracking_events_page_not_blank CHECK (btrim(page_path) <> ''),
  CONSTRAINT user_tracking_events_name_check CHECK (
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
      'level_reached'
    )
  )
);

CREATE TABLE public.user_attributions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users (id) ON DELETE CASCADE,
  visitor_id text,
  first_utm_source text,
  first_utm_medium text,
  first_utm_campaign text,
  first_referrer text,
  first_landing_path text,
  first_seen_at timestamptz,
  last_utm_source text,
  last_utm_medium text,
  last_utm_campaign text,
  last_referrer text,
  last_landing_path text,
  last_seen_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT user_attributions_identity_check CHECK (
    user_id IS NOT NULL OR visitor_id IS NOT NULL
  )
);

CREATE UNIQUE INDEX user_attributions_user_id_key
  ON public.user_attributions (user_id)
  WHERE user_id IS NOT NULL;

CREATE UNIQUE INDEX user_attributions_visitor_id_key
  ON public.user_attributions (visitor_id)
  WHERE visitor_id IS NOT NULL;

CREATE TABLE public.user_tracking_ignored_users (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  reason text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX idx_user_tracking_sessions_visitor_last_seen
  ON public.user_tracking_sessions (visitor_id, last_seen_at DESC);

CREATE INDEX idx_user_tracking_sessions_last_seen
  ON public.user_tracking_sessions (last_seen_at DESC);

CREATE INDEX idx_user_tracking_events_session_occurred
  ON public.user_tracking_events (session_id, occurred_at DESC);

CREATE INDEX idx_user_tracking_events_name_occurred
  ON public.user_tracking_events (event_name, occurred_at DESC);

CREATE OR REPLACE FUNCTION public.set_tracking_row_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_user_tracking_sessions_updated
  BEFORE UPDATE ON public.user_tracking_sessions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_tracking_row_updated_at();

CREATE TRIGGER trg_user_attributions_updated
  BEFORE UPDATE ON public.user_attributions
  FOR EACH ROW
  EXECUTE FUNCTION public.set_tracking_row_updated_at();

ALTER TABLE public.user_tracking_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_tracking_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_attributions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_tracking_ignored_users ENABLE ROW LEVEL SECURITY;

CREATE POLICY user_tracking_sessions_owner_select
  ON public.user_tracking_sessions
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY user_tracking_events_owner_select
  ON public.user_tracking_events
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY user_attributions_owner_select
  ON public.user_attributions
  FOR SELECT TO authenticated
  USING (private.is_owner());

CREATE POLICY user_tracking_ignored_owner_select
  ON public.user_tracking_ignored_users
  FOR SELECT TO authenticated
  USING (private.is_owner());

GRANT SELECT ON public.user_tracking_sessions TO authenticated;
GRANT SELECT ON public.user_tracking_events TO authenticated;
GRANT SELECT ON public.user_attributions TO authenticated;
GRANT SELECT ON public.user_tracking_ignored_users TO authenticated;

GRANT ALL ON public.user_tracking_sessions TO service_role;
GRANT ALL ON public.user_tracking_events TO service_role;
GRANT ALL ON public.user_attributions TO service_role;
GRANT ALL ON public.user_tracking_ignored_users TO service_role;

CREATE OR REPLACE FUNCTION public.owner_get_tracking_sessions(
  p_visitor_id text,
  p_limit integer DEFAULT 20
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  v_rows jsonb;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_visitor_id IS NULL OR btrim(p_visitor_id) = '' THEN
    RAISE EXCEPTION 'visitor_id required';
  END IF;

  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 100 THEN
    p_limit := 20;
  END IF;

  SELECT coalesce(jsonb_agg(row_data ORDER BY started_at DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT jsonb_build_object(
      'id', s.id,
      'visitor_id', s.visitor_id,
      'user_id', s.user_id,
      'started_at', s.started_at,
      'last_seen_at', s.last_seen_at,
      'landing_path', s.landing_path,
      'device_type', s.device_type,
      'locale', s.locale
    ) AS row_data,
    s.started_at
    FROM public.user_tracking_sessions s
    WHERE s.visitor_id = p_visitor_id
    ORDER BY s.started_at DESC
    LIMIT p_limit
  ) scoped;

  RETURN jsonb_build_object('data', v_rows);
END;
$$;

CREATE OR REPLACE FUNCTION public.owner_get_tracking_events(
  p_visitor_id text,
  p_limit integer DEFAULT 50
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, private
AS $$
DECLARE
  v_rows jsonb;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;

  IF p_visitor_id IS NULL OR btrim(p_visitor_id) = '' THEN
    RAISE EXCEPTION 'visitor_id required';
  END IF;

  IF p_limit IS NULL OR p_limit < 1 OR p_limit > 200 THEN
    p_limit := 50;
  END IF;

  SELECT coalesce(jsonb_agg(row_data ORDER BY occurred_at DESC), '[]'::jsonb)
  INTO v_rows
  FROM (
    SELECT jsonb_build_object(
      'id', e.id,
      'session_id', e.session_id,
      'event_name', e.event_name,
      'page_path', e.page_path,
      'properties', e.properties,
      'occurred_at', e.occurred_at
    ) AS row_data,
    e.occurred_at
    FROM public.user_tracking_events e
    WHERE e.visitor_id = p_visitor_id
    ORDER BY e.occurred_at DESC
    LIMIT p_limit
  ) scoped;

  RETURN jsonb_build_object('data', v_rows);
END;
$$;

GRANT EXECUTE ON FUNCTION public.owner_get_tracking_sessions (text, integer) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_get_tracking_events (text, integer) TO authenticated;

CREATE OR REPLACE FUNCTION public.tracking_purge_stale_sessions(p_days integer DEFAULT 90)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deleted integer;
BEGIN
  IF p_days IS NULL OR p_days < 30 THEN
    p_days := 90;
  END IF;

  DELETE FROM public.user_tracking_sessions
  WHERE last_seen_at < now() - make_interval(days => p_days);

  GET DIAGNOSTICS v_deleted = ROW_COUNT;
  RETURN v_deleted;
END;
$$;

REVOKE ALL ON FUNCTION public.tracking_purge_stale_sessions (integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.tracking_purge_stale_sessions (integer) TO service_role;