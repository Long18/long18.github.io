-- Media Library fixes from the Phase 11 review (D81; local only until the owner applies it, D28).
-- 1. Copy with Replace into the item's own folder matched the item itself and trashed it: keep both instead.
-- 2. Replace in Move or Copy trashed a file the site uses, which the next Publish would drop: refuse with in_use.
-- 3. Restore returned the count of the last item only.

-- in_use (55006) when the item a Replace would trash, or any file in that folder, is used on the site.
CREATE OR REPLACE FUNCTION private.media_replace_check(p_type text, p_id uuid)
RETURNS void
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM public.media_usage AS u
    JOIN public.media_assets AS a ON a.id = u.asset_id AND a.deleted_at IS NULL
    WHERE CASE WHEN p_type = 'folder'
      THEN a.folder_id IN (SELECT t.id FROM private.media_folder_tree(ARRAY[p_id]) AS t)
      ELSE a.id = p_id END
  ) THEN
    RAISE EXCEPTION 'in_use' USING ERRCODE = '55006';
  END IF;
END;
$$;

CREATE OR REPLACE FUNCTION public.media_copy_begin(p_folder_ids uuid[], p_asset_ids uuid[], p_target uuid, p_conflict text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $$
DECLARE
  r record;
  v_clash uuid;
  v_name text;
  out jsonb := '[]'::jsonb;
  skipped integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  PERFORM private.media_live_folder(p_target);
  IF p_target IN (SELECT id FROM private.media_folder_tree(p_folder_ids)) THEN
    RAISE EXCEPTION 'move_into_self' USING ERRCODE = '22023';
  END IF;
  FOR r IN
    SELECT 'folder' AS type, id, name FROM public.media_folders
    WHERE id = ANY (coalesce(p_folder_ids, '{}')) AND deleted_at IS NULL
    UNION ALL
    SELECT 'asset', id, name FROM public.media_assets
    WHERE id = ANY (coalesce(p_asset_ids, '{}')) AND deleted_at IS NULL AND status = 'ready'
  LOOP
    v_name := r.name;
    v_clash := private.media_taken(p_target, r.name, r.type = 'folder', NULL);
    IF v_clash IS NOT NULL THEN
      IF p_conflict IS NULL THEN
        RAISE EXCEPTION 'name_conflict' USING ERRCODE = '23505', DETAIL = r.name;
      ELSIF p_conflict = 'skip' THEN
        skipped := skipped + 1;
        CONTINUE;
      ELSIF p_conflict = 'replace' AND v_clash <> r.id THEN
        PERFORM private.media_replace_check(r.type, v_clash);
        PERFORM private.media_trash_item(r.type, v_clash);
      ELSE
        v_name := private.media_free_name(p_target, r.name, r.type = 'folder');
      END IF;
    END IF;
    IF r.type = 'folder' THEN
      out := out || private.media_copy_folder(r.id, p_target, v_name);
    ELSE
      out := out || jsonb_build_array(private.media_copy_asset(r.id, p_target, v_name));
    END IF;
  END LOOP;
  RETURN jsonb_build_object('copies', out, 'skipped', skipped);
END;
$$;

CREATE OR REPLACE FUNCTION public.media_move(p_folder_ids uuid[], p_asset_ids uuid[], p_target uuid, p_conflict text)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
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
        PERFORM private.media_replace_check(r.type, v_clash);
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

CREATE OR REPLACE FUNCTION public.media_restore(p_ids uuid[])
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $$
DECLARE
  v_root uuid;
  v_parent uuid;
  v_name text;
  v_is_folder boolean;
  n integer := 0;
  m integer := 0;
  total integer := 0;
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
    total := total + n + m;
  END LOOP;
  RETURN total;
END;
$$;
