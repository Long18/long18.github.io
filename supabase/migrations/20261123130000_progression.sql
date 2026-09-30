-- Progression: visitor profiles, XP rules, levels, awards, game settings

CREATE TYPE public.xp_counted AS ENUM (
  'once',
  'per_stage',
  'per_project',
  'per_item'
);

CREATE TABLE public.visitor_profile (
  user_id uuid PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  display_name text NOT NULL,
  avatar_url text,
  xp_total integer NOT NULL DEFAULT 0,
  level integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_seen_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT visitor_profile_xp_total_nonneg CHECK (xp_total >= 0),
  CONSTRAINT visitor_profile_level_positive CHECK (level >= 1)
);

CREATE TABLE public.xp_rule (
  key text PRIMARY KEY,
  label jsonb NOT NULL,
  event_names text[] NOT NULL,
  xp integer NOT NULL,
  counted public.xp_counted NOT NULL,
  cap_xp integer,
  enabled boolean NOT NULL DEFAULT true,
  sort integer NOT NULL,
  CONSTRAINT xp_rule_xp_positive CHECK (xp > 0),
  CONSTRAINT xp_rule_cap_xp_positive CHECK (cap_xp IS NULL OR cap_xp > 0)
);

CREATE TABLE public.xp_level (
  level integer PRIMARY KEY,
  xp_required integer NOT NULL,
  title jsonb NOT NULL,
  CONSTRAINT xp_level_xp_required_nonneg CHECK (xp_required >= 0),
  CONSTRAINT xp_level_level_positive CHECK (level >= 1)
);

CREATE TABLE public.xp_award (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users (id) ON DELETE CASCADE,
  rule_key text NOT NULL REFERENCES public.xp_rule (key),
  subject_key text NOT NULL,
  xp integer NOT NULL,
  event_id uuid,
  awarded_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT xp_award_unique UNIQUE (user_id, rule_key, subject_key),
  CONSTRAINT xp_award_xp_positive CHECK (xp > 0)
);

CREATE INDEX xp_award_user_awarded_at_idx
  ON public.xp_award (user_id, awarded_at DESC);

CREATE TABLE public.game_setting (
  id text PRIMARY KEY,
  daily_xp_cap integer NOT NULL,
  CONSTRAINT game_setting_daily_xp_cap_positive CHECK (daily_xp_cap > 0)
);

INSERT INTO public.game_setting (id, daily_xp_cap)
VALUES ('default', 500);

INSERT INTO public.xp_level (level, xp_required, title)
VALUES
  (1, 0, '{"en": "Visitor", "vi": "Khách"}'::jsonb),
  (2, 100, '{"en": "Player", "vi": "Người chơi"}'::jsonb),
  (3, 250, '{"en": "Explorer", "vi": "Nhà thám hiểm"}'::jsonb),
  (4, 450, '{"en": "Collector", "vi": "Người sưu tầm"}'::jsonb),
  (5, 700, '{"en": "Insider", "vi": "Người trong cuộc"}'::jsonb),
  (6, 1000, '{"en": "Completionist", "vi": "Hoàn tất"}'::jsonb);

INSERT INTO public.xp_rule (key, label, event_names, xp, counted, cap_xp, enabled, sort)
VALUES
  (
    'gate_passed',
    '{"en": "Pass the gate", "vi": "Vượt cổng"}'::jsonb,
    ARRAY['gate_passed'],
    10,
    'once',
    NULL,
    true,
    1
  ),
  (
    'stage_completed',
    '{"en": "Finish a stage", "vi": "Hoàn thành một màn"}'::jsonb,
    ARRAY['stage_completed'],
    20,
    'per_stage',
    NULL,
    true,
    2
  ),
  (
    'project_opened',
    '{"en": "Read a project", "vi": "Đọc một dự án"}'::jsonb,
    ARRAY['project_opened'],
    10,
    'per_project',
    NULL,
    true,
    3
  ),
  (
    'project_media_opened',
    '{"en": "Look at its media", "vi": "Xem media của dự án"}'::jsonb,
    ARRAY['project_media_opened'],
    2,
    'per_item',
    10,
    true,
    4
  ),
  (
    'project_try',
    '{"en": "Try it", "vi": "Dùng thử"}'::jsonb,
    ARRAY['project_link_clicked', 'project_embed_played'],
    25,
    'per_project',
    NULL,
    true,
    5
  ),
  (
    'project_shared',
    '{"en": "Share it", "vi": "Chia sẻ"}'::jsonb,
    ARRAY['project_shared'],
    5,
    'per_project',
    NULL,
    true,
    6
  ),
  (
    'auth_signin_success',
    '{"en": "First sign-in", "vi": "Đăng nhập lần đầu"}'::jsonb,
    ARRAY['auth_signin_success'],
    50,
    'once',
    NULL,
    true,
    7
  );

CREATE OR REPLACE FUNCTION private.progression_level_for_xp(p_xp_total integer)
RETURNS integer
LANGUAGE sql
STABLE
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT xl.level
      FROM public.xp_level AS xl
      WHERE xl.xp_required <= p_xp_total
      ORDER BY xl.level DESC
      LIMIT 1
    ),
    1
  );
$$;

CREATE OR REPLACE FUNCTION public.award_xp(
  p_rule_key text,
  p_subject_key text,
  p_user_id uuid DEFAULT auth.uid(),
  p_event_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_rule public.xp_rule%ROWTYPE;
  v_profile public.visitor_profile%ROWTYPE;
  v_daily_cap integer;
  v_today_xp integer;
  v_project_cap integer;
  v_project_prefix text;
  v_award_xp integer;
  v_new_total integer;
  v_old_level integer;
  v_new_level integer;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'no_user');
  END IF;

  SELECT *
  INTO v_rule
  FROM public.xp_rule
  WHERE key = p_rule_key AND enabled;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'rule_disabled');
  END IF;

  IF EXISTS (
    SELECT 1
    FROM public.xp_award
    WHERE user_id = p_user_id
      AND rule_key = p_rule_key
      AND subject_key = p_subject_key
  ) THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'duplicate');
  END IF;

  SELECT daily_xp_cap
  INTO v_daily_cap
  FROM public.game_setting
  WHERE id = 'default';

  SELECT COALESCE(SUM(xp), 0)
  INTO v_today_xp
  FROM public.xp_award
  WHERE user_id = p_user_id
    AND awarded_at >= date_trunc('day', now() AT TIME ZONE 'utc');

  IF v_today_xp >= v_daily_cap THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'daily_cap');
  END IF;

  v_award_xp := LEAST(v_rule.xp, v_daily_cap - v_today_xp);

  IF v_rule.counted = 'per_item' AND v_rule.cap_xp IS NOT NULL THEN
  v_project_prefix := split_part(p_subject_key, ':', 1);

    SELECT COALESCE(SUM(xp), 0)
    INTO v_project_cap
    FROM public.xp_award
    WHERE user_id = p_user_id
      AND rule_key = p_rule_key
      AND split_part(subject_key, ':', 1) = v_project_prefix;

    IF v_project_cap + v_award_xp > v_rule.cap_xp THEN
      v_award_xp := GREATEST(v_rule.cap_xp - v_project_cap, 0);
    END IF;
  END IF;

  IF v_award_xp <= 0 THEN
    RETURN jsonb_build_object('awarded', false, 'reason', 'project_cap');
  END IF;

  INSERT INTO public.visitor_profile (user_id, display_name, avatar_url)
  VALUES (p_user_id, 'Visitor', NULL)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT *
  INTO v_profile
  FROM public.visitor_profile
  WHERE user_id = p_user_id
  FOR UPDATE;

  v_old_level := v_profile.level;
  v_new_total := v_profile.xp_total + v_award_xp;
  v_new_level := private.progression_level_for_xp(v_new_total);

  INSERT INTO public.xp_award (user_id, rule_key, subject_key, xp, event_id)
  VALUES (p_user_id, p_rule_key, p_subject_key, v_award_xp, p_event_id);

  UPDATE public.visitor_profile
  SET
    xp_total = v_new_total,
    level = v_new_level,
    last_seen_at = now()
  WHERE user_id = p_user_id;

  RETURN jsonb_build_object(
    'awarded', true,
    'xp', v_award_xp,
    'rule_key', p_rule_key,
    'subject_key', p_subject_key,
    'xp_total', v_new_total,
    'level', v_new_level,
    'level_up', v_new_level > v_old_level
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.delete_my_account()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = private, public, auth
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  IF private.is_owner() THEN
    RAISE EXCEPTION 'owner_cannot_delete';
  END IF;

  DELETE FROM public.xp_award WHERE user_id = v_user_id;
  DELETE FROM public.visitor_profile WHERE user_id = v_user_id;

  IF to_regclass('public.user_tracking_events') IS NOT NULL THEN
    DELETE FROM public.user_tracking_events WHERE user_id = v_user_id;
  END IF;

  IF to_regclass('public.user_tracking_sessions') IS NOT NULL THEN
    DELETE FROM public.user_tracking_sessions WHERE user_id = v_user_id;
  END IF;

  IF to_regclass('public.user_attributions') IS NOT NULL THEN
    DELETE FROM public.user_attributions WHERE user_id = v_user_id;
  END IF;

  DELETE FROM auth.users WHERE id = v_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.award_xp(text, text, uuid, uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.award_xp(text, text, uuid, uuid) TO service_role;

REVOKE ALL ON FUNCTION public.delete_my_account() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.delete_my_account() TO authenticated;

ALTER TABLE public.visitor_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_rule ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_level ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.xp_award ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.game_setting ENABLE ROW LEVEL SECURITY;

CREATE POLICY visitor_profile_select_own ON public.visitor_profile
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR private.is_owner());

CREATE POLICY visitor_profile_update_own ON public.visitor_profile
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

CREATE POLICY xp_rule_public_select ON public.xp_rule
  FOR SELECT TO anon, authenticated
  USING (enabled);

CREATE POLICY xp_rule_owner_all ON public.xp_rule
  FOR ALL TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY xp_level_select ON public.xp_level
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY xp_level_owner_all ON public.xp_level
  FOR ALL TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY xp_award_select_own ON public.xp_award
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR private.is_owner());

CREATE POLICY game_setting_select ON public.game_setting
  FOR SELECT TO anon, authenticated
  USING (true);

CREATE POLICY game_setting_owner_update ON public.game_setting
  FOR UPDATE TO authenticated
  USING (private.is_owner())
  WITH CHECK (private.is_owner());

CREATE POLICY game_setting_owner_insert ON public.game_setting
  FOR INSERT TO authenticated
  WITH CHECK (private.is_owner());

CREATE POLICY game_setting_owner_delete ON public.game_setting
  FOR DELETE TO authenticated
  USING (private.is_owner());

GRANT SELECT ON public.visitor_profile TO authenticated;
GRANT UPDATE (display_name, avatar_url) ON public.visitor_profile TO authenticated;

GRANT SELECT ON public.xp_rule TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.xp_rule TO authenticated;

GRANT SELECT ON public.xp_level TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.xp_level TO authenticated;

GRANT SELECT ON public.xp_award TO authenticated;

GRANT SELECT ON public.game_setting TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.game_setting TO authenticated;
GRANT SELECT, UPDATE ON public.game_setting TO service_role;