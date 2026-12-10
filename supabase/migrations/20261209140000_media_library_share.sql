-- Media Library versions and share links (D79, local only until the owner applies it remotely, D28).
-- A version keeps its own type and size so restoring it puts the right facts back on the file.
-- A share link opens one file or one folder on the public page /s/<token>. The bucket is public, so a password or
-- the download switch only guards that page, not a raw URL someone already has.

ALTER TABLE public.media_asset_versions
  ADD COLUMN mime_type text,
  ADD COLUMN width integer,
  ADD COLUMN height integer;

UPDATE public.media_asset_versions AS v
SET mime_type = a.mime_type, width = a.width, height = a.height
FROM public.media_assets AS a
WHERE a.id = v.asset_id AND a.storage_path = v.storage_path;

-- Same as 20261209110100, plus the version's type and size.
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
    INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes, checksum, mime_type, width, height)
    VALUES (p_asset_id, 1, p_storage_path, p_size, p_checksum, p_mime, p_width, p_height);
    PERFORM private.media_audit('upload', 'asset', p_asset_id,
      jsonb_build_object('name', a.name, 'folder', a.folder_id, 'size', p_size));
    RETURN;
  END IF;

  SELECT coalesce(max(version), 0) + 1 INTO v_next FROM public.media_asset_versions WHERE asset_id = p_asset_id;
  IF a.status <> 'ready' OR a.deleted_at IS NOT NULL OR p_version <> v_next THEN
    RAISE EXCEPTION 'bad_version' USING ERRCODE = '22023';
  END IF;
  INSERT INTO public.media_asset_versions (asset_id, version, storage_path, size_bytes, checksum, mime_type, width, height)
  VALUES (p_asset_id, p_version, p_storage_path, p_size, p_checksum, p_mime, p_width, p_height);
  UPDATE public.media_assets SET storage_path = p_storage_path, current_version = p_version, mime_type = p_mime,
    size_bytes = p_size, checksum_sha256 = p_checksum, width = p_width, height = p_height,
    thumbnail_path = coalesce(p_thumbnail_path, thumbnail_path)
  WHERE id = p_asset_id;
  v_refs := private.media_rewrite_refs(a.storage_path, p_storage_path);
  PERFORM private.media_audit('replace', 'asset', p_asset_id, jsonb_build_object(
    'before', a.storage_path, 'after', p_storage_path, 'version', p_version, 'references', v_refs));
END;
$$;


-- Make an earlier version current again: the file's facts come from that version and every reference to the
-- current key is rewritten to it, as Replace does. Returns how many references changed.
-- bad_version: no such version, or it is already current.
CREATE OR REPLACE FUNCTION public.media_version_restore(p_asset_id uuid, p_version integer)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  a public.media_assets;
  v public.media_asset_versions;
  v_refs integer;
BEGIN
  PERFORM private.media_owner_only();
  SELECT * INTO a FROM public.media_assets WHERE id = p_asset_id AND status = 'ready' AND deleted_at IS NULL FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002';
  END IF;
  SELECT * INTO v FROM public.media_asset_versions WHERE asset_id = p_asset_id AND version = p_version;
  IF NOT FOUND OR v.storage_path = a.storage_path THEN
    RAISE EXCEPTION 'bad_version' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM storage.objects WHERE bucket_id = 'media' AND name = v.storage_path) THEN
    RAISE EXCEPTION 'object_missing' USING ERRCODE = 'P0002';
  END IF;
  UPDATE public.media_assets SET storage_path = v.storage_path, current_version = v.version,
    mime_type = coalesce(v.mime_type, mime_type), size_bytes = v.size_bytes, checksum_sha256 = v.checksum,
    width = v.width, height = v.height
  WHERE id = p_asset_id;
  v_refs := private.media_rewrite_refs(a.storage_path, v.storage_path);
  PERFORM private.media_audit('restore_version', 'asset', p_asset_id, jsonb_build_object(
    'before', a.storage_path, 'after', v.storage_path, 'version', v.version, 'references', v_refs));
  RETURN v_refs;
END;
$$;

CREATE TABLE public.media_shares (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token text NOT NULL UNIQUE,
  asset_id uuid REFERENCES public.media_assets (id) ON DELETE CASCADE,
  folder_id uuid REFERENCES public.media_folders (id) ON DELETE CASCADE,
  password_hash text,
  has_password boolean GENERATED ALWAYS AS (password_hash IS NOT NULL) STORED,
  allow_download boolean NOT NULL DEFAULT true,
  expires_at timestamptz,
  view_count integer NOT NULL DEFAULT 0,
  last_viewed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  revoked_at timestamptz,
  CONSTRAINT media_shares_one_target CHECK ((asset_id IS NULL) <> (folder_id IS NULL))
);

-- Failed opens (wrong password or unknown token) per hashed IP, for the rate limit in media_share_open.
CREATE TABLE public.media_share_attempts (
  ip_hash text NOT NULL,
  at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX media_share_attempts_ip ON public.media_share_attempts (ip_hash, at);

ALTER TABLE public.media_shares ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_share_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY media_shares_owner_select ON public.media_shares FOR SELECT TO authenticated USING (private.is_owner());
REVOKE ALL ON public.media_shares, public.media_share_attempts FROM anon, authenticated;
GRANT SELECT (id, token, asset_id, folder_id, has_password, allow_download, expires_at, view_count, last_viewed_at, created_at,
  revoked_at) ON public.media_shares TO authenticated;
GRANT ALL ON public.media_shares, public.media_share_attempts TO service_role;

-- A new link to a live file or folder. A password (4 to 200 characters) is stored as a bcrypt hash.
-- bad_password, bad_expiry (22023); not_found when the target is not live.
CREATE OR REPLACE FUNCTION public.media_share_create(
  p_type text, p_id uuid, p_password text, p_expires_at timestamptz, p_allow_download boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_token text := translate(encode(extensions.gen_random_bytes(18), 'base64'), '+/', '-_');
  v_id uuid;
BEGIN
  PERFORM private.media_owner_only();
  IF p_password IS NOT NULL AND char_length(p_password) NOT BETWEEN 4 AND 200 THEN
    RAISE EXCEPTION 'bad_password' USING ERRCODE = '22023';
  END IF;
  IF p_expires_at IS NOT NULL AND p_expires_at <= now() THEN
    RAISE EXCEPTION 'bad_expiry' USING ERRCODE = '22023';
  END IF;
  IF NOT (
    (p_type = 'asset' AND EXISTS (SELECT 1 FROM public.media_assets WHERE id = p_id AND status = 'ready' AND deleted_at IS NULL))
    OR (p_type = 'folder' AND EXISTS (SELECT 1 FROM public.media_folders WHERE id = p_id AND deleted_at IS NULL))
  ) THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = 'P0002';
  END IF;
  INSERT INTO public.media_shares (token, asset_id, folder_id, password_hash, allow_download, expires_at)
  VALUES (
    v_token,
    CASE WHEN p_type = 'asset' THEN p_id END,
    CASE WHEN p_type = 'folder' THEN p_id END,
    CASE WHEN p_password IS NOT NULL THEN extensions.crypt(p_password, extensions.gen_salt('bf', 10)) END,
    coalesce(p_allow_download, true),
    p_expires_at
  )
  RETURNING id INTO v_id;
  PERFORM private.media_audit('share', p_type, p_id, jsonb_build_object('share', v_id,
    'password', p_password IS NOT NULL, 'expires_at', p_expires_at, 'download', coalesce(p_allow_download, true)));
  RETURN jsonb_build_object('id', v_id, 'token', v_token);
END;
$$;

CREATE OR REPLACE FUNCTION public.media_share_revoke(p_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.media_owner_only();
  UPDATE public.media_shares SET revoked_at = now() WHERE id = p_id AND revoked_at IS NULL;
  IF FOUND THEN
    PERFORM private.media_audit('unshare', 'share', p_id, '{}'::jsonb);
  END IF;
END;
$$;

-- Open a link for the public page (called by the media-share Edge Function only, with the visitor's hashed IP).
-- Answers with a status instead of raising, so a failed attempt is kept: five failures in 15 minutes from one
-- IP hash lock it out. Unknown tokens count as failures, so tokens cannot be guessed at speed.
CREATE OR REPLACE FUNCTION public.media_share_open(p_token text, p_password text, p_ip_hash text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  s public.media_shares;
  v_name text;
  v_files jsonb;
BEGIN
  -- One open per IP hash at a time, so a burst cannot all read the count before any failure is written.
  PERFORM pg_advisory_xact_lock(hashtext('media_share_open:' || p_ip_hash));
  DELETE FROM public.media_share_attempts WHERE at < now() - interval '1 day';
  IF (SELECT count(*) FROM public.media_share_attempts
      WHERE ip_hash = p_ip_hash AND at > now() - interval '15 minutes') >= 5 THEN
    RETURN jsonb_build_object('status', 'rate_limited');
  END IF;
  SELECT * INTO s FROM public.media_shares WHERE token = p_token AND revoked_at IS NULL;
  IF NOT FOUND THEN
    INSERT INTO public.media_share_attempts (ip_hash) VALUES (p_ip_hash);
    RETURN jsonb_build_object('status', 'not_found');
  END IF;
  IF s.expires_at IS NOT NULL AND s.expires_at <= now() THEN
    RETURN jsonb_build_object('status', 'expired');
  END IF;
  IF s.password_hash IS NOT NULL THEN
    IF coalesce(p_password, '') = '' THEN
      RETURN jsonb_build_object('status', 'password');
    END IF;
    IF extensions.crypt(p_password, s.password_hash) <> s.password_hash THEN
      INSERT INTO public.media_share_attempts (ip_hash) VALUES (p_ip_hash);
      RETURN jsonb_build_object('status', 'wrong_password');
    END IF;
  END IF;

  IF s.asset_id IS NOT NULL THEN
    SELECT a.name, jsonb_build_array(jsonb_build_object('name', a.name, 'path', '', 'key', a.storage_path,
      'mime', a.mime_type, 'size', a.size_bytes, 'width', a.width, 'height', a.height))
    INTO v_name, v_files
    FROM public.media_assets AS a WHERE a.id = s.asset_id AND a.status = 'ready' AND a.deleted_at IS NULL;
  ELSE
    SELECT f.name INTO v_name FROM public.media_folders AS f WHERE f.id = s.folder_id AND f.deleted_at IS NULL;
    IF v_name IS NOT NULL THEN
      WITH RECURSIVE tree (id, path) AS (
        SELECT s.folder_id, ''::text
        UNION ALL
        SELECT c.id, t.path || c.name || '/' FROM public.media_folders AS c JOIN tree AS t ON c.parent_id = t.id
        WHERE c.deleted_at IS NULL
      )
      SELECT coalesce(jsonb_agg(jsonb_build_object('name', a.name, 'path', t.path, 'key', a.storage_path,
        'mime', a.mime_type, 'size', a.size_bytes, 'width', a.width, 'height', a.height) ORDER BY t.path, a.name),
        '[]'::jsonb)
      INTO v_files
      FROM public.media_assets AS a JOIN tree AS t ON a.folder_id = t.id
      WHERE a.status = 'ready' AND a.deleted_at IS NULL;
    END IF;
  END IF;
  IF v_name IS NULL THEN
    RETURN jsonb_build_object('status', 'not_found');
  END IF;

  UPDATE public.media_shares SET view_count = view_count + 1, last_viewed_at = now() WHERE id = s.id;
  RETURN jsonb_build_object('status', 'ok', 'name', v_name, 'kind', CASE WHEN s.asset_id IS NULL THEN 'folder' ELSE 'file' END,
    'allow_download', s.allow_download, 'expires_at', s.expires_at, 'files', v_files);
END;
$$;

REVOKE ALL ON FUNCTION public.media_version_restore(uuid, integer),
  public.media_share_create(text, uuid, text, timestamptz, boolean), public.media_share_revoke(uuid),
  public.media_share_open(text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.media_version_restore(uuid, integer),
  public.media_share_create(text, uuid, text, timestamptz, boolean), public.media_share_revoke(uuid) TO authenticated;
REVOKE ALL ON FUNCTION public.media_share_open(text, text, text) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.media_share_open(text, text, text) TO service_role;
