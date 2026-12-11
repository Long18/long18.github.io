-- Insights bulk delete (D90): the owner deletes the visits of many visitors at once, or every visit, to keep the
-- tracking tables small. Each call leaves one audit note (private.tracking; owner_audit_revert refuses it).

CREATE OR REPLACE FUNCTION public.owner_delete_tracking(p_visitor_ids text[], p_all boolean DEFAULT false)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_sessions integer;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;
  IF NOT p_all AND coalesce(cardinality(p_visitor_ids), 0) = 0 THEN
    RETURN 0;
  END IF;

  -- Every DELETE keeps a WHERE: pg-safeupdate refuses one without.
  DELETE FROM public.user_tracking_events WHERE p_all OR visitor_id = ANY (p_visitor_ids);
  DELETE FROM public.user_tracking_sessions WHERE p_all OR visitor_id = ANY (p_visitor_ids);
  GET DIAGNOSTICS v_sessions = ROW_COUNT;
  DELETE FROM public.user_attributions WHERE p_all OR visitor_id = ANY (p_visitor_ids);

  INSERT INTO public.audit_log (table_schema, table_name, record_key, operation, old_data, actor_id, actor_role)
  VALUES (
    'private', 'tracking', jsonb_build_object('all', p_all), 'DELETE',
    jsonb_build_object('sessions', v_sessions, 'visitors', CASE WHEN p_all THEN NULL ELSE cardinality(p_visitor_ids) END),
    auth.uid(), 'owner'
  );
  RETURN v_sessions;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_delete_tracking(text[], boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_delete_tracking(text[], boolean) TO authenticated;
