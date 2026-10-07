-- Progression, owner side: player stats for Game Design and a reset that only the owner may run.
-- Owner SELECT on visitor_profile and xp_award already exists (`OR private.is_owner()` in 20261123130000).

CREATE VIEW public.visitor_player_stat
WITH (security_invoker = true)
AS
SELECT
  vp.user_id,
  vp.display_name,
  vp.level,
  vp.xp_total,
  vp.last_seen_at,
  (count(*) FILTER (WHERE xa.rule_key = 'project_opened'))::int AS projects_read,
  (count(*) FILTER (WHERE xa.rule_key = 'project_try'))::int AS projects_tried
FROM public.visitor_profile AS vp
LEFT JOIN public.xp_award AS xa ON xa.user_id = vp.user_id
GROUP BY vp.user_id;

REVOKE ALL ON public.visitor_player_stat FROM PUBLIC, anon;
GRANT SELECT ON public.visitor_player_stat TO authenticated;

CREATE OR REPLACE FUNCTION public.owner_reset_player_xp(p_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.xp_award WHERE user_id = p_user_id;

  UPDATE public.visitor_profile
  SET xp_total = 0, level = 1
  WHERE user_id = p_user_id;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_reset_player_xp(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_reset_player_xp(uuid) TO authenticated;
