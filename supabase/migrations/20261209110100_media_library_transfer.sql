-- Media Library writes, part 2: upload, replace, copy, log, settings and purge (D73, D75; local only, D28).
-- The browser sends the bytes straight to Storage under the owner's session; these functions only reserve the key
-- and confirm the object landed. New keys: portfolio/assets/<asset id>/<version>.<ext>.

-- Types and sizes the admin already accepts (src/admin/media/media-limits.ts, media-kind.ts, the About resume
-- and the Explore map model). Anything else is refused.
CREATE OR REPLACE FUNCTION private.media_upload_limit(p_mime text)
RETURNS bigint
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE p_mime
    WHEN 'image/png' THEN 8 * 1024 * 1024
    WHEN 'image/jpeg' THEN 8 * 1024 * 1024
    WHEN 'image/webp' THEN 8 * 1024 * 1024
    WHEN 'image/gif' THEN 10 * 1024 * 1024
    WHEN 'video/mp4' THEN 50 * 1024 * 1024
    WHEN 'video/webm' THEN 50 * 1024 * 1024
    WHEN 'application/pdf' THEN 5 * 1024 * 1024
    WHEN 'model/gltf-binary' THEN 50 * 1024 * 1024
  END::bigint;
$$;

CREATE OR REPLACE FUNCTION private.media_ext(p_mime text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE p_mime
    WHEN 'image/png' THEN 'png' WHEN 'image/jpeg' THEN 'jpg' WHEN 'image/webp' THEN 'webp'
    WHEN 'image/gif' THEN 'gif' WHEN 'video/mp4' THEN 'mp4' WHEN 'video/webm' THEN 'webm'
    WHEN 'application/pdf' THEN 'pdf' WHEN 'model/gltf-binary' THEN 'glb'
  END;
$$;

-- Point every content reference at a new key (replace and merge). The public site follows on the next Publish.
CREATE OR REPLACE FUNCTION private.media_rewrite_refs(p_old text, p_new text)
RETURNS integer
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  n integer := 0;
  c integer;
BEGIN
  UPDATE public.project_media SET path = replace(path, p_old, p_new) WHERE public.media_key(path) = p_old;
  GET DIAGNOSTICS c = ROW_COUNT; n := n + c;
  UPDATE public.project_media SET poster_path = replace(poster_path, p_old, p_new)
  WHERE public.media_key(poster_path) = p_old;
  GET DIAGNOSTICS c = ROW_COUNT; n := n + c;
  UPDATE public.profile SET avatar_path = replace(avatar_path, p_old, p_new) WHERE public.media_key(avatar_path) = p_old;
  GET DIAGNOSTICS c = ROW_COUNT; n := n + c;
  UPDATE public.profile SET resume_path = replace(resume_path, p_old, p_new) WHERE public.media_key(resume_path) = p_old;
  GET DIAGNOSTICS c = ROW_COUNT; n := n + c;
  UPDATE public.skill SET icon_path = replace(icon_path, p_old, p_new) WHERE public.media_key(icon_path) = p_old;
  GET DIAGNOSTICS c = ROW_COUNT; n := n + c;
  UPDATE public.explore_map SET model_path = replace(model_path, p_old, p_new) WHERE public.media_key(model_path) = p_old;
  GET DIAGNOSTICS c = ROW_COUNT; n := n + c;
  RETURN n;
END;
$$;

-- Reserve a key for an upload. A clash with a live file asks first (name_conflict) unless p_conflict says
-- replace (new version of that file), keep_both or skip.
CREATE OR REPLACE FUNCTION public.media_upload_begin(
  p_folder uuid, p_name text, p_mime text, p_size bigint, p_conflict text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_limit bigint := private.media_upload_limit(p_mime);
  v_clash uuid;
  v_name text;
  v_id uuid;
  v_version integer;
BEGIN
  PERFORM private.media_owner_only();
  IF v_limit IS NULL THEN
    RAISE EXCEPTION 'type_not_allowed' USING ERRCODE = '22023';
  END IF;
  IF p_size IS NULL OR p_size <= 0 OR p_size > v_limit THEN
    RAISE EXCEPTION 'too_large' USING ERRCODE = '22023';
  END IF;
  PERFORM private.media_live_folder(p_folder);
  v_name := private.media_check_name(p_name);
  v_clash := private.media_taken(p_folder, v_name, false, NULL);
  IF v_clash IS NOT NULL THEN
    IF p_conflict IS NULL THEN
      RAISE EXCEPTION 'name_conflict' USING ERRCODE = '23505', DETAIL = v_name;
    ELSIF p_conflict = 'skip' THEN
      RETURN jsonb_build_object('skipped', true);
    ELSIF p_conflict = 'replace' THEN
      SELECT coalesce(max(version), 0) + 1 INTO v_version FROM public.media_asset_versions WHERE asset_id = v_clash;
      RETURN jsonb_build_object('asset_id', v_clash, 'version', v_version, 'replace', true,
        'storage_path', 'portfolio/assets/' || v_clash || '/' || v_version || '.' || private.media_ext(p_mime));
    END IF;
    v_name := private.media_free_name(p_folder, v_name, false);
  END IF;
  v_id := gen_random_uuid();
  INSERT INTO public.media_assets (id, folder_id, name, storage_path, mime_type, size_bytes, status)
  VALUES (v_id, p_folder, v_name, 'portfolio/assets/' || v_id || '/1.' || private.media_ext(p_mime), p_mime, p_size,
    'pending');
  RETURN jsonb_build_object('asset_id', v_id, 'version', 1, 'name', v_name,
    'storage_path', 'portfolio/assets/' || v_id || '/1.' || private.media_ext(p_mime));
END;
$$;

-- Confirm an upload (version 1) or a replacement (a later version) once the object exists in Storage.
CREATE OR REPLACE FUNCTION public.media_upload_finalize(
  p_asset_id uuid, p_version integer, p_storage_path text, p_mime text, p_size bigint, p_checksum text,
  p_width integer, p_height integer, p_thumbnail_path text
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  a public.media_assets;
  v_next integer;
  v_refs integer;
BEGIN
  PERFORM private.media_owner_only();
  SELECT * INTO a FROM public.media_assets WHERE id = p_asset_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002';
  END IF;
  IF p_storage_path NOT LIKE 'portfolio/assets/' || p_asset_id || '/' || p_version || '.%'
    OR (p_thumbnail_path IS NOT NULL AND p_thumbnail_path NOT LIKE 'portfolio/assets/' || p_asset_id || '/thumb%') THEN
    RAISE EXCEPTION 'bad_path' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'media' AND name = p_storage_path) THEN
    RAISE EXCEPTION 'object_missing' USING ERRCODE = 'P0002';
  END IF;

  IF a.status = 'pending' AND p_version = 1 THEN
    UPDATE public.media_assets SET status = 'ready', mime_type = p_mime, size_bytes = p_size,
      checksum_sha256 = p_checksum, width = p_width, height = p_height, thumbnail_path = p_thumbnail_path
    WHERE id = p_asset_id;
    INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes, checksum)
    VALUES (p_asset_id, 1, p_storage_path, p_size, p_checksum);
    PERFORM private.media_audit('upload', 'asset', p_asset_id,
      jsonb_build_object('name', a.name, 'folder', a.folder_id, 'size', p_size));
    RETURN;
  END IF;

  SELECT coalesce(max(version), 0) + 1 INTO v_next FROM public.media_asset_versions WHERE asset_id = p_asset_id;
  IF a.status <> 'ready' OR a.deleted_at IS NOT NULL OR p_version <> v_next THEN
    RAISE EXCEPTION 'bad_version' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes, checksum)
  VALUES (p_asset_id, p_version, p_storage_path, p_size, p_checksum);
  UPDATE public.media_assets SET storage_path = p_storage_path, current_version = p_version, mime_type = p_mime,
    size_bytes = p_size, checksum_sha256 = p_checksum, width = p_width, height = p_height,
    thumbnail_path = coalesce(p_thumbnail_path, thumbnail_path)
  WHERE id = p_asset_id;
  v_refs := private.media_rewrite_refs(a.storage_path, p_storage_path);
  PERFORM private.media_audit('replace', 'asset', p_asset_id, jsonb_build_object(
    'before', a.storage_path, 'after', p_storage_path, 'version', p_version, 'references', v_refs));
END;
$$;

-- Reserve copies of files and whole folders under p_target. Returns the object pairs for the browser to copy;
-- media_copy_finalize marks each copy ready once its object exists. Usage is never copied.
CREATE OR REPLACE FUNCTION private.media_copy_asset(p_src uuid, p_target uuid, p_name text)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  s public.media_assets;
  v_id uuid := gen_random_uuid();
  v_ext text;
  v_path text;
BEGIN
  SELECT * INTO s FROM public.media_assets WHERE id = p_src;
  v_ext := coalesce(nullif(substring(s.storage_path FROM '\.([A-Za-z0-9]+)$'), ''), 'bin');
  v_path := 'portfolio/assets/' || v_id || '/1.' || lower(v_ext);
  INSERT INTO public.media_assets (id, folder_id, name, storage_path, mime_type, size_bytes, width, height,
    checksum_sha256, thumbnail_path, status)
  VALUES (v_id, p_target, p_name, v_path, s.mime_type, s.size_bytes, s.width, s.height, s.checksum_sha256,
    CASE WHEN s.thumbnail_path IS NOT NULL THEN 'portfolio/assets/' || v_id || '/thumb.webp' END, 'pending');
  RETURN jsonb_build_object('asset_id', v_id, 'from', s.storage_path, 'to', v_path,
    'thumb_from', s.thumbnail_path,
    'thumb_to', CASE WHEN s.thumbnail_path IS NOT NULL THEN 'portfolio/assets/' || v_id || '/thumb.webp' END);
END;
$$;

CREATE OR REPLACE FUNCTION private.media_copy_folder(p_src uuid, p_target uuid, p_name text)
RETURNS jsonb
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  v_id uuid;
  r record;
  out jsonb := '[]'::jsonb;
BEGIN
  INSERT INTO public.media_folders (parent_id, name) VALUES (p_target, p_name) RETURNING id INTO v_id;
  FOR r IN SELECT id, name FROM public.media_assets WHERE folder_id = p_src AND deleted_at IS NULL AND status = 'ready' LOOP
    out := out || private.media_copy_asset(r.id, v_id, r.name);
  END LOOP;
  FOR r IN SELECT id, name FROM public.media_folders WHERE parent_id = p_src AND deleted_at IS NULL LOOP
    out := out || private.media_copy_folder(r.id, v_id, r.name);
  END LOOP;
  RETURN out;
END;
$$;

CREATE OR REPLACE FUNCTION public.media_copy_begin(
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
      ELSIF p_conflict = 'replace' THEN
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

CREATE OR REPLACE FUNCTION public.media_copy_finalize(p_asset_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  r record;
  n integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  FOR r IN
    SELECT a.* FROM public.media_assets AS a
    WHERE a.id = ANY (coalesce(p_asset_ids, '{}')) AND a.status = 'pending'
      AND EXISTS (SELECT 1 FROM storage.objects AS o WHERE o.bucket_id = 'media' AND o.name = a.storage_path)
  LOOP
    UPDATE public.media_assets SET status = 'ready' WHERE id = r.id;
    INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes, checksum)
    VALUES (r.id, 1, r.storage_path, r.size_bytes, r.checksum_sha256);
    PERFORM private.media_audit('copy', 'asset', r.id, jsonb_build_object('name', r.name, 'folder', r.folder_id));
    n := n + 1;
  END LOOP;
  RETURN n;
END;
$$;

-- Actions with no row change of their own (download, zip download).
CREATE OR REPLACE FUNCTION public.media_log(p_action text, p_target_type text, p_target_id uuid, p_metadata jsonb)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.media_owner_only();
  IF p_action NOT IN ('download', 'download_zip') THEN
    RAISE EXCEPTION 'bad_action' USING ERRCODE = '22023';
  END IF;
  PERFORM private.media_audit(p_action, p_target_type, p_target_id, p_metadata);
END;
$$;

CREATE OR REPLACE FUNCTION public.media_settings_update(p_trash_retention_days integer, p_max_versions integer)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  before jsonb;
BEGIN
  PERFORM private.media_owner_only();
  SELECT to_jsonb(s) INTO before FROM public.media_settings AS s;
  UPDATE public.media_settings SET trash_retention_days = p_trash_retention_days, max_versions = p_max_versions;
  PERFORM private.media_audit('settings', 'settings', NULL, jsonb_build_object('before', before,
    'after', jsonb_build_object('trash_retention_days', p_trash_retention_days, 'max_versions', p_max_versions)));
END;
$$;

-- What the purge function removes: trashed items past purge_after, uploads left pending for a day, and versions
-- past max_versions. A key still held by an asset that stays is never listed.
CREATE OR REPLACE FUNCTION public.media_purge_due()
RETURNS jsonb
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  WITH due AS (
    SELECT id FROM public.media_assets
    WHERE (deleted_at IS NOT NULL AND purge_after <= now()) OR (status = 'pending' AND created_at < now() - interval '1 day')
  ),
  old_versions AS (
    SELECT v.asset_id, v.version, v.storage_path FROM public.media_asset_versions AS v
    JOIN public.media_assets AS a ON a.id = v.asset_id
    WHERE a.id NOT IN (SELECT id FROM due) AND v.version <> a.current_version
      AND v.version <= (SELECT max(version) FROM public.media_asset_versions WHERE asset_id = a.id)
        - (SELECT max_versions FROM public.media_settings)
  ),
  kept AS (
    SELECT storage_path AS k FROM public.media_assets WHERE id NOT IN (SELECT id FROM due)
    UNION SELECT thumbnail_path FROM public.media_assets WHERE id NOT IN (SELECT id FROM due) AND thumbnail_path IS NOT NULL
    UNION SELECT v.storage_path FROM public.media_asset_versions AS v
      WHERE v.asset_id NOT IN (SELECT id FROM due)
        AND (v.asset_id, v.version) NOT IN (SELECT asset_id, version FROM old_versions)
  ),
  keys AS (
    SELECT storage_path AS k FROM public.media_assets WHERE id IN (SELECT id FROM due)
    UNION SELECT thumbnail_path FROM public.media_assets WHERE id IN (SELECT id FROM due) AND thumbnail_path IS NOT NULL
    UNION SELECT storage_path FROM public.media_asset_versions WHERE asset_id IN (SELECT id FROM due)
    UNION SELECT storage_path FROM old_versions
  )
  SELECT jsonb_build_object(
    'asset_ids', coalesce((SELECT jsonb_agg(id) FROM due), '[]'::jsonb),
    'folder_ids', coalesce((SELECT jsonb_agg(id) FROM public.media_folders
      WHERE deleted_at IS NOT NULL AND purge_after <= now()), '[]'::jsonb),
    'version_keys', coalesce((SELECT jsonb_agg(storage_path) FROM old_versions), '[]'::jsonb),
    'object_keys', coalesce((SELECT jsonb_agg(k) FROM keys WHERE k NOT IN (SELECT k FROM kept)), '[]'::jsonb)
  );
$$;

CREATE OR REPLACE FUNCTION public.media_purge_done(p_asset_ids uuid[], p_folder_ids uuid[], p_version_keys text[])
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  n integer;
  m integer;
  v integer;
BEGIN
  DELETE FROM public.media_asset_versions WHERE storage_path = ANY (coalesce(p_version_keys, '{}'));
  GET DIAGNOSTICS v = ROW_COUNT;
  DELETE FROM public.media_assets WHERE id = ANY (coalesce(p_asset_ids, '{}'));
  GET DIAGNOSTICS n = ROW_COUNT;
  DELETE FROM public.media_folders WHERE id = ANY (coalesce(p_folder_ids, '{}'));
  GET DIAGNOSTICS m = ROW_COUNT;
  IF n + m + v > 0 THEN
    PERFORM private.media_audit('purge', 'trash', NULL,
      jsonb_build_object('assets', n, 'folders', m, 'versions', v));
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.media_upload_begin(uuid, text, text, bigint, text),
  public.media_upload_finalize(uuid, integer, text, text, bigint, text, integer, integer, text),
  public.media_copy_begin(uuid[], uuid[], uuid, text), public.media_copy_finalize(uuid[]),
  public.media_log(text, text, uuid, jsonb), public.media_settings_update(integer, integer),
  public.media_purge_due(), public.media_purge_done(uuid[], uuid[], text[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.media_upload_begin(uuid, text, text, bigint, text),
  public.media_upload_finalize(uuid, integer, text, text, bigint, text, integer, integer, text),
  public.media_copy_begin(uuid[], uuid[], uuid, text), public.media_copy_finalize(uuid[]),
  public.media_log(text, text, uuid, jsonb), public.media_settings_update(integer, integer) TO authenticated;
REVOKE ALL ON FUNCTION public.media_purge_due(), public.media_purge_done(uuid[], uuid[], text[]) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.media_purge_due(), public.media_purge_done(uuid[], uuid[], text[]) TO service_role;
