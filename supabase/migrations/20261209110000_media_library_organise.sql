-- Media Library writes, part 1: create, rename, move, trash, restore (D73, local only until applied remotely, D28).
-- Every write is one owner-only SECURITY DEFINER function that logs to media_audit_log in the same transaction.
-- Errors the admin maps to messages: not_owner (42501), name_taken / name_conflict (23505),
-- move_into_self, bad_name, folder_missing (22023).

ALTER TABLE public.media_folders ADD COLUMN trash_root uuid;
ALTER TABLE public.media_assets ADD COLUMN trash_root uuid;

CREATE OR REPLACE FUNCTION private.media_owner_only()
RETURNS void
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
BEGIN
  IF NOT private.is_owner() THEN
    RAISE EXCEPTION 'not_owner' USING ERRCODE = '42501';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION private.media_audit(p_action text, p_target_type text, p_target_id uuid, p_metadata jsonb)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  h jsonb := nullif(current_setting('request.headers', true), '')::jsonb;
BEGIN
  INSERT INTO public.media_audit_log (action, target_type, target_id, metadata, ip, user_agent)
  VALUES (
    p_action, p_target_type, p_target_id, coalesce(p_metadata, '{}'::jsonb),
    nullif(btrim(split_part(coalesce(h ->> 'x-forwarded-for', h ->> 'cf-connecting-ip', ''), ',', 1)), ''),
    h ->> 'user-agent'
  );
END;
$$;

CREATE OR REPLACE FUNCTION private.media_check_name(p_name text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
SET search_path = ''
AS $$
BEGIN
  IF p_name IS NULL OR p_name <> btrim(p_name) OR char_length(p_name) NOT BETWEEN 1 AND 255
    OR p_name ~ '[/\\:*?"<>|]' THEN
    RAISE EXCEPTION 'bad_name' USING ERRCODE = '22023';
  END IF;
  RETURN p_name;
END;
$$;

-- The live item in p_folder that already has this name (folders and files are separate name spaces).
CREATE OR REPLACE FUNCTION private.media_taken(p_folder uuid, p_name text, p_is_folder boolean, p_exclude uuid)
RETURNS uuid
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT id FROM public.media_folders
  WHERE p_is_folder AND parent_id IS NOT DISTINCT FROM p_folder AND lower(name) = lower(p_name)
    AND deleted_at IS NULL AND id IS DISTINCT FROM p_exclude
  UNION ALL
  SELECT id FROM public.media_assets
  WHERE NOT p_is_folder AND folder_id IS NOT DISTINCT FROM p_folder AND lower(name) = lower(p_name)
    AND deleted_at IS NULL AND id IS DISTINCT FROM p_exclude
  LIMIT 1;
$$;

-- p_name, or "name (n).ext" with the first n that is free.
CREATE OR REPLACE FUNCTION private.media_free_name(p_folder uuid, p_name text, p_is_folder boolean)
RETURNS text
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
DECLARE
  dot integer := CASE WHEN p_is_folder THEN 0 ELSE char_length(p_name) - position('.' IN reverse(p_name)) + 1 END;
  base text := CASE WHEN dot > 1 AND dot <= char_length(p_name) THEN left(p_name, dot - 1) ELSE p_name END;
  ext text := CASE WHEN dot > 1 AND dot <= char_length(p_name) THEN substr(p_name, dot) ELSE '' END;
  candidate text := p_name;
  n integer := 0;
BEGIN
  WHILE private.media_taken(p_folder, candidate, p_is_folder, NULL) IS NOT NULL LOOP
    n := n + 1;
    candidate := base || ' (' || n || ')' || ext;
  END LOOP;
  RETURN candidate;
END;
$$;

CREATE OR REPLACE FUNCTION private.media_folder_tree(p_ids uuid[])
RETURNS TABLE (id uuid)
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  WITH RECURSIVE t AS (
    SELECT f.id FROM public.media_folders AS f WHERE f.id = ANY (coalesce(p_ids, '{}'))
    UNION
    SELECT c.id FROM public.media_folders AS c JOIN t ON c.parent_id = t.id
  )
  SELECT t.id FROM t;
$$;

CREATE OR REPLACE FUNCTION private.media_live_folder(p_id uuid)
RETURNS void
LANGUAGE plpgsql
STABLE
SET search_path = ''
AS $$
BEGIN
  IF p_id IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.media_folders WHERE id = p_id AND deleted_at IS NULL
  ) THEN
    RAISE EXCEPTION 'folder_missing' USING ERRCODE = '22023';
  END IF;
END;
$$;

-- Trash one item: a folder takes everything under it, all marked with the same trash_root.
CREATE OR REPLACE FUNCTION private.media_trash_item(p_type text, p_id uuid)
RETURNS integer
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  stamp timestamptz := now();
  purge timestamptz := now() + make_interval(days => (SELECT trash_retention_days FROM public.media_settings));
  n integer := 0;
  m integer := 0;
BEGIN
  IF p_type = 'folder' THEN
    UPDATE public.media_folders SET deleted_at = stamp, purge_after = purge, trash_root = p_id
    WHERE id IN (SELECT id FROM private.media_folder_tree(ARRAY[p_id])) AND deleted_at IS NULL;
    GET DIAGNOSTICS n = ROW_COUNT;
    UPDATE public.media_assets SET deleted_at = stamp, purge_after = purge, trash_root = p_id
    WHERE folder_id IN (SELECT id FROM private.media_folder_tree(ARRAY[p_id])) AND deleted_at IS NULL;
    GET DIAGNOSTICS m = ROW_COUNT;
  ELSE
    UPDATE public.media_assets SET deleted_at = stamp, purge_after = purge, trash_root = p_id
    WHERE id = p_id AND deleted_at IS NULL;
    GET DIAGNOSTICS m = ROW_COUNT;
  END IF;
  IF n + m > 0 THEN
    PERFORM private.media_audit('trash', p_type, p_id, jsonb_build_object('items', n + m, 'purge_after', purge));
  END IF;
  RETURN n + m;
END;
$$;

CREATE OR REPLACE FUNCTION public.media_folder_create(p_parent uuid, p_name text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_name text;
  v_id uuid;
BEGIN
  PERFORM private.media_owner_only();
  PERFORM private.media_live_folder(p_parent);
  v_name := private.media_free_name(p_parent, private.media_check_name(p_name), true);
  INSERT INTO public.media_folders (parent_id, name) VALUES (p_parent, v_name) RETURNING id INTO v_id;
  PERFORM private.media_audit('create', 'folder', v_id, jsonb_build_object('name', v_name, 'parent', p_parent));
  RETURN jsonb_build_object('id', v_id, 'name', v_name);
END;
$$;

CREATE OR REPLACE FUNCTION public.media_rename(p_type text, p_id uuid, p_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_old text;
  v_parent uuid;
BEGIN
  PERFORM private.media_owner_only();
  PERFORM private.media_check_name(p_name);
  IF p_type = 'folder' THEN
    SELECT name, parent_id INTO v_old, v_parent FROM public.media_folders WHERE id = p_id AND deleted_at IS NULL;
  ELSE
    SELECT name, folder_id INTO v_old, v_parent FROM public.media_assets WHERE id = p_id AND deleted_at IS NULL;
  END IF;
  IF v_old IS NULL THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002';
  END IF;
  IF private.media_taken(v_parent, p_name, p_type = 'folder', p_id) IS NOT NULL THEN
    RAISE EXCEPTION 'name_taken' USING ERRCODE = '23505';
  END IF;
  IF p_type = 'folder' THEN
    UPDATE public.media_folders SET name = p_name WHERE id = p_id;
  ELSE
    UPDATE public.media_assets SET name = p_name WHERE id = p_id;
  END IF;
  PERFORM private.media_audit('rename', p_type, p_id, jsonb_build_object('before', v_old, 'after', p_name));
END;
$$;

-- Move rows only; the object keys and every URL stay as they are. p_conflict: replace | keep_both | skip,
-- or NULL to stop with name_conflict so the admin can ask.
CREATE OR REPLACE FUNCTION public.media_move(
  p_folder_ids uuid[], p_asset_ids uuid[], p_target uuid, p_conflict text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  r record;
  v_clash uuid;
  v_name text;
  moved jsonb := '[]'::jsonb;
  skipped integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  PERFORM private.media_live_folder(p_target);
  IF p_target IN (SELECT id FROM private.media_folder_tree(p_folder_ids)) THEN
    RAISE EXCEPTION 'move_into_self' USING ERRCODE = '22023';
  END IF;

  FOR r IN
    SELECT 'folder' AS type, id, name, parent_id AS parent FROM public.media_folders
    WHERE id = ANY (coalesce(p_folder_ids, '{}')) AND deleted_at IS NULL
    UNION ALL
    SELECT 'asset', id, name, folder_id FROM public.media_assets
    WHERE id = ANY (coalesce(p_asset_ids, '{}')) AND deleted_at IS NULL AND status = 'ready'
  LOOP
    CONTINUE WHEN r.parent IS NOT DISTINCT FROM p_target;
    v_name := r.name;
    v_clash := private.media_taken(p_target, r.name, r.type = 'folder', r.id);
    IF v_clash IS NOT NULL THEN
      IF p_conflict IS NULL THEN
        RAISE EXCEPTION 'name_conflict' USING ERRCODE = '23505', DETAIL = r.name;
      ELSIF p_conflict = 'skip' THEN
        skipped := skipped + 1;
        CONTINUE;
      ELSIF p_conflict = 'replace' THEN
        PERFORM private.media_trash_item(r.type, v_clash);
      ELSE
        v_name := private.media_free_name(p_target, r.name, r.type = 'folder');
      END IF;
    END IF;
    IF r.type = 'folder' THEN
      UPDATE public.media_folders SET parent_id = p_target, name = v_name WHERE id = r.id;
    ELSE
      UPDATE public.media_assets SET folder_id = p_target, name = v_name WHERE id = r.id;
    END IF;
    moved := moved || jsonb_build_object('type', r.type, 'id', r.id, 'from', r.parent, 'name', r.name);
    PERFORM private.media_audit('move', r.type, r.id,
      jsonb_build_object('from', r.parent, 'to', p_target, 'name_before', r.name, 'name_after', v_name));
  END LOOP;
  RETURN jsonb_build_object('moved', moved, 'skipped', skipped);
END;
$$;

CREATE OR REPLACE FUNCTION public.media_trash(p_folder_ids uuid[], p_asset_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_id uuid;
  n integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  FOREACH v_id IN ARRAY coalesce(p_folder_ids, '{}') LOOP
    n := n + private.media_trash_item('folder', v_id);
  END LOOP;
  FOREACH v_id IN ARRAY coalesce(p_asset_ids, '{}') LOOP
    n := n + private.media_trash_item('asset', v_id);
  END LOOP;
  RETURN n;
END;
$$;

-- Restore trash roots to their old folder, or to the top when that folder is gone or still in the trash.
CREATE OR REPLACE FUNCTION public.media_restore(p_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_root uuid;
  v_parent uuid;
  v_name text;
  v_is_folder boolean;
  n integer := 0;
  m integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  FOREACH v_root IN ARRAY coalesce(p_ids, '{}') LOOP
    v_is_folder := EXISTS (SELECT 1 FROM public.media_folders WHERE id = v_root AND trash_root = v_root);
    IF v_is_folder THEN
      SELECT parent_id, name INTO v_parent, v_name FROM public.media_folders WHERE id = v_root;
    ELSE
      SELECT folder_id, name INTO v_parent, v_name FROM public.media_assets WHERE id = v_root AND trash_root = v_root;
      CONTINUE WHEN NOT FOUND;
    END IF;
    IF v_parent IS NOT NULL AND NOT EXISTS (
      SELECT 1 FROM public.media_folders WHERE id = v_parent AND deleted_at IS NULL
    ) THEN
      v_parent := NULL;
    END IF;
    v_name := private.media_free_name(v_parent, v_name, v_is_folder);
    UPDATE public.media_folders SET deleted_at = NULL, purge_after = NULL, trash_root = NULL
    WHERE trash_root = v_root;
    GET DIAGNOSTICS n = ROW_COUNT;
    UPDATE public.media_assets SET deleted_at = NULL, purge_after = NULL, trash_root = NULL
    WHERE trash_root = v_root;
    GET DIAGNOSTICS m = ROW_COUNT;
    IF v_is_folder THEN
      UPDATE public.media_folders SET parent_id = v_parent, name = v_name WHERE id = v_root;
    ELSE
      UPDATE public.media_assets SET folder_id = v_parent, name = v_name WHERE id = v_root;
    END IF;
    PERFORM private.media_audit('restore', CASE WHEN v_is_folder THEN 'folder' ELSE 'asset' END, v_root,
      jsonb_build_object('items', n + m, 'to', v_parent));
  END LOOP;
  RETURN n + m;
END;
$$;

-- Mark trash roots (or the whole trash when p_ids is NULL) for the next purge run.
CREATE OR REPLACE FUNCTION public.media_delete_forever(p_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  n integer := 0;
  m integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  UPDATE public.media_folders SET purge_after = now()
  WHERE deleted_at IS NOT NULL AND (p_ids IS NULL OR trash_root = ANY (p_ids));
  GET DIAGNOSTICS n = ROW_COUNT;
  UPDATE public.media_assets SET purge_after = now()
  WHERE deleted_at IS NOT NULL AND (p_ids IS NULL OR trash_root = ANY (p_ids));
  GET DIAGNOSTICS m = ROW_COUNT;
  PERFORM private.media_audit('delete_forever', 'trash', NULL,
    jsonb_build_object('roots', to_jsonb(p_ids), 'items', n + m));
  RETURN n + m;
END;
$$;

-- Usage of the given assets and of every asset under the given folders (for the trash warning).
CREATE OR REPLACE FUNCTION public.media_usage_for(p_folder_ids uuid[], p_asset_ids uuid[])
RETURNS SETOF public.media_usage
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT u.* FROM public.media_usage AS u
  JOIN public.media_assets AS a ON a.id = u.asset_id
  WHERE a.id = ANY (coalesce(p_asset_ids, '{}'))
     OR a.folder_id IN (SELECT id FROM private.media_folder_tree(p_folder_ids));
$$;

REVOKE ALL ON FUNCTION public.media_folder_create(uuid, text), public.media_rename(text, uuid, text),
  public.media_move(uuid[], uuid[], uuid, text), public.media_trash(uuid[], uuid[]), public.media_restore(uuid[]),
  public.media_delete_forever(uuid[]), public.media_usage_for(uuid[], uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.media_folder_create(uuid, text), public.media_rename(text, uuid, text),
  public.media_move(uuid[], uuid[], uuid, text), public.media_trash(uuid[], uuid[]), public.media_restore(uuid[]),
  public.media_delete_forever(uuid[]), public.media_usage_for(uuid[], uuid[]) TO authenticated;

