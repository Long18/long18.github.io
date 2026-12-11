-- Audit log (D89): one row per INSERT, UPDATE or DELETE on the owner's content, Game Design and visitor tables,
-- with the row before and after. The owner reads it beside the Media Library's own log, reverts an entry and
-- deletes entries. Media tables are left to media_audit_log (logged by the media functions), and the tracking
-- tables are themselves the visit log, so neither gets a trigger here.

CREATE TABLE public.audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  table_schema text NOT NULL,
  table_name text NOT NULL,
  record_key jsonb NOT NULL,
  operation text NOT NULL CHECK (operation IN ('INSERT', 'UPDATE', 'DELETE')),
  old_data jsonb,
  new_data jsonb,
  changed_fields text[],
  actor_id uuid,
  actor_role text NOT NULL CHECK (actor_role IN ('owner', 'user', 'system')),
  -- The visitor the row belongs to: their entries go with their account (delete_my_account).
  subject_id uuid REFERENCES auth.users (id) ON DELETE CASCADE,
  reverted_from bigint REFERENCES public.audit_log (id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_log_created ON public.audit_log (created_at DESC, id DESC);
CREATE INDEX audit_log_table ON public.audit_log (table_name);
CREATE INDEX audit_log_subject ON public.audit_log (subject_id);
CREATE INDEX audit_log_actor_created ON public.audit_log (actor_id, created_at DESC);
CREATE INDEX audit_log_reverted_from ON public.audit_log (reverted_from);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY audit_log_owner_select ON public.audit_log FOR SELECT TO authenticated USING (private.is_owner());
REVOKE ALL ON public.audit_log FROM anon, authenticated;
GRANT SELECT ON public.audit_log TO authenticated;
GRANT ALL ON public.audit_log TO service_role;

-- Trigger arguments are the table's primary key columns.
CREATE OR REPLACE FUNCTION private.audit_row()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_old jsonb := CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END;
  v_new jsonb := CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END;
  v_row jsonb := coalesce(v_new, v_old);
  v_revert bigint := nullif(current_setting('audit.revert_of', true), '')::bigint;
  v_actor uuid := auth.uid();
  v_changed text[];
  v_key jsonb;
  v_subject uuid;
BEGIN
  -- Only owner_audit_revert (as the owner) may mark a change as a revert; anyone can call set_config.
  IF v_revert IS NOT NULL AND NOT private.is_owner() THEN
    v_revert := NULL;
  END IF;
  -- shortcut: a visitor writing more than 100 entries an hour is dropped (flood guard); move to a rate limit if real use hits it.
  IF v_actor IS NOT NULL AND NOT private.is_owner()
    AND (SELECT count(*) FROM public.audit_log AS l WHERE l.actor_id = v_actor AND l.created_at > now() - interval '1 hour') >= 100 THEN
    RETURN NULL;
  END IF;

  IF TG_OP = 'UPDATE' THEN
    SELECT array_agg(k ORDER BY k) INTO v_changed
    FROM jsonb_object_keys(v_new) AS k
    WHERE v_new -> k IS DISTINCT FROM v_old -> k;
    -- A visit only moves last_seen_at; logging it would bury every real change.
    IF v_revert IS NULL AND (v_changed IS NULL OR v_changed <@ ARRAY['last_seen_at', 'updated_at']) THEN
      RETURN NULL;
    END IF;
  END IF;

  SELECT jsonb_object_agg(k, v_row -> k) INTO v_key FROM unnest(TG_ARGV) AS k;

  IF v_row ->> 'user_id' ~* '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$' THEN
    v_subject := (v_row ->> 'user_id')::uuid;
    -- The account is being deleted (cascade): its rows leave no trace.
    IF NOT EXISTS (SELECT 1 FROM auth.users AS u WHERE u.id = v_subject) THEN
      RETURN NULL;
    END IF;
  END IF;

  INSERT INTO public.audit_log (
    table_schema, table_name, record_key, operation, old_data, new_data, changed_fields,
    actor_id, actor_role, subject_id, reverted_from
  )
  VALUES (
    TG_TABLE_SCHEMA, TG_TABLE_NAME, v_key, TG_OP, v_old, v_new, v_changed,
    v_actor,
    CASE WHEN private.is_owner() THEN 'owner' WHEN v_actor IS NOT NULL THEN 'user' ELSE 'system' END,
    v_subject, v_revert
  );
  RETURN NULL;
END;
$$;

REVOKE ALL ON FUNCTION private.audit_row() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.profile FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.experience FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.education FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.skill FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.category FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.project FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.project_section FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.project_block FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.project_media FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.stage_content FOR EACH ROW
  EXECUTE FUNCTION private.audit_row('stage_id', 'slot', 'ref_table', 'ref_id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.site_text FOR EACH ROW EXECUTE FUNCTION private.audit_row('key');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.explore_map FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.explore_map_pins FOR EACH ROW EXECUTE FUNCTION private.audit_row('project_id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.xp_rule FOR EACH ROW EXECUTE FUNCTION private.audit_row('key');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.xp_level FOR EACH ROW EXECUTE FUNCTION private.audit_row('level');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.game_setting FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.visitor_profile FOR EACH ROW EXECUTE FUNCTION private.audit_row('user_id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.xp_award FOR EACH ROW EXECUTE FUNCTION private.audit_row('id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON public.user_tracking_ignored_users FOR EACH ROW
  EXECUTE FUNCTION private.audit_row('user_id');
CREATE TRIGGER audit_row AFTER INSERT OR UPDATE OR DELETE ON private.owner FOR EACH ROW EXECUTE FUNCTION private.audit_row('user_id');

-- Both logs as one feed, newest first by the caller. security_invoker keeps each table's owner-only policy.
CREATE VIEW public.audit_feed WITH (security_invoker = true) AS
SELECT
  'data'::text AS source,
  a.id,
  a.created_at,
  a.table_name,
  a.operation,
  a.record_key::text AS record,
  a.old_data,
  a.new_data,
  a.changed_fields,
  a.actor_id,
  a.actor_role,
  a.subject_id,
  a.reverted_from,
  (SELECT min(r.id) FROM public.audit_log AS r WHERE r.reverted_from = a.id) AS reverted_by,
  NULL::text AS ip,
  NULL::text AS user_agent
FROM public.audit_log AS a
UNION ALL
SELECT
  'media', m.id, m.created_at, 'media_' || m.target_type, m.action, coalesce(m.target_id::text, ''),
  NULL, m.metadata, NULL, NULL, 'owner', NULL, NULL, NULL, m.ip, m.user_agent
FROM public.media_audit_log AS m;

REVOKE ALL ON public.audit_feed FROM anon, authenticated;
GRANT SELECT ON public.audit_feed TO authenticated;

-- Puts the row back as it was before the entry. It runs as postgres, so the owner can also undo a visitor's own
-- change (visitor_profile, xp_award), which no policy lets the owner write: intended (D89).
-- An UPDATE restores only the fields that entry changed, so a later
-- edit to other fields stays. The change it makes is logged with reverted_from pointing at the entry.
CREATE OR REPLACE FUNCTION public.owner_audit_revert(p_id bigint)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  e public.audit_log;
  v_rel regclass;
  v_keys text;
  v_cols text;
  v_count integer;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO e FROM public.audit_log WHERE id = p_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'audit_not_found' USING ERRCODE = 'P0002';
  END IF;
  -- private.owner stays out: reverting it could lock the owner out of the admin.
  IF e.table_schema <> 'public' OR e.table_name = 'audit_log' THEN
    RAISE EXCEPTION 'audit_not_revertable' USING ERRCODE = '22023';
  END IF;
  IF EXISTS (SELECT 1 FROM public.audit_log AS r WHERE r.reverted_from = p_id) THEN
    RAISE EXCEPTION 'audit_already_reverted' USING ERRCODE = '22023';
  END IF;

  v_rel := format('%I.%I', e.table_schema, e.table_name)::regclass;
  SELECT string_agg(quote_ident(k), ', ') INTO v_keys FROM jsonb_object_keys(e.record_key) AS k;
  SELECT string_agg(quote_ident(a.attname), ', ' ORDER BY a.attnum) INTO v_cols
  FROM pg_catalog.pg_attribute AS a
  WHERE a.attrelid = v_rel AND a.attnum > 0 AND NOT a.attisdropped AND a.attgenerated = ''
    AND CASE WHEN e.operation = 'UPDATE' THEN a.attname = ANY (e.changed_fields) ELSE e.old_data ? a.attname END;

  IF v_cols IS NULL AND e.operation <> 'INSERT' THEN
    RAISE EXCEPTION 'audit_not_revertable' USING ERRCODE = '22023';
  END IF;

  PERFORM set_config('audit.revert_of', p_id::text, true);

  IF e.operation = 'INSERT' THEN
    EXECUTE format('DELETE FROM %s WHERE (%s) = (SELECT %s FROM jsonb_populate_record(NULL::%s, $1))', v_rel, v_keys, v_keys, v_rel)
      USING e.record_key;
  ELSIF e.operation = 'DELETE' THEN
    EXECUTE format('INSERT INTO %s (%s) OVERRIDING SYSTEM VALUE SELECT %s FROM jsonb_populate_record(NULL::%s, $1)', v_rel, v_cols, v_cols, v_rel)
      USING e.old_data;
  ELSE
    EXECUTE format(
      'UPDATE %s SET (%s) = (SELECT %s FROM jsonb_populate_record(NULL::%s, $1)) WHERE (%s) = (SELECT %s FROM jsonb_populate_record(NULL::%s, $2))',
      v_rel, v_cols, v_cols, v_rel, v_keys, v_keys, v_rel
    ) USING e.old_data, e.record_key;
  END IF;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  PERFORM set_config('audit.revert_of', '', true);

  IF v_count = 0 THEN
    RAISE EXCEPTION 'audit_row_missing' USING ERRCODE = 'P0002';
  END IF;
  -- A cascade logs child rows too; the entry for this table is the one to return.
  RETURN (SELECT max(r.id) FROM public.audit_log AS r WHERE r.reverted_from = p_id AND r.table_name = e.table_name);
END;
$$;

-- Deletes the chosen entries from either log, or every entry before p_before. Leaves one entry saying how many.
CREATE OR REPLACE FUNCTION public.owner_audit_delete(p_data_ids bigint[], p_media_ids bigint[], p_before timestamptz DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_data integer;
  v_media integer;
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;

  DELETE FROM public.audit_log
  WHERE id = ANY (coalesce(p_data_ids, '{}')) OR (p_before IS NOT NULL AND created_at < p_before);
  GET DIAGNOSTICS v_data = ROW_COUNT;
  DELETE FROM public.media_audit_log
  WHERE id = ANY (coalesce(p_media_ids, '{}')) OR (p_before IS NOT NULL AND created_at < p_before);
  GET DIAGNOSTICS v_media = ROW_COUNT;

  IF v_data + v_media > 0 THEN
    INSERT INTO public.audit_log (table_schema, table_name, record_key, operation, old_data, actor_id, actor_role)
    VALUES (
      'public', 'audit_log', jsonb_build_object('before', p_before), 'DELETE',
      jsonb_build_object('entries', v_data, 'media_entries', v_media), auth.uid(), 'owner'
    );
  END IF;
  RETURN v_data + v_media;
END;
$$;

REVOKE ALL ON FUNCTION public.owner_audit_revert(bigint), public.owner_audit_delete(bigint[], bigint[], timestamptz)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.owner_audit_revert(bigint), public.owner_audit_delete(bigint[], bigint[], timestamptz)
  TO authenticated;
