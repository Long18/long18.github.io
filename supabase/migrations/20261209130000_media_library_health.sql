-- Media Library health (D78, local only until the owner applies it remotely, D28): references that point at a
-- missing or trashed file, the bucket's real size, and merging files with the same bytes into one.

-- A reference (media_ref) is broken when no object answers its key (or, for a repository prefix, none under it),
-- or when the library file it names is in the Trash: the next Publish drops it (D75).
CREATE OR REPLACE FUNCTION public.media_broken_refs()
RETURNS TABLE (
  entity_type text, entity_id text, field text, block_id text, row_id text, storage_key text, reason text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.media_owner_only();
  RETURN QUERY
  SELECT r.entity_type, r.entity_id::text, r.field, r.block_id::text, r.row_id::text, r.storage_key,
    CASE WHEN o.found THEN 'trashed' ELSE 'missing' END
  FROM public.media_ref AS r
  CROSS JOIN LATERAL (
    SELECT EXISTS (
      SELECT 1 FROM storage.objects AS so
      WHERE so.bucket_id = 'media'
        AND (so.name = r.storage_key
          OR (r.is_prefix AND left(so.name, length(r.storage_key) + 1) = r.storage_key || '/'))
    ) AS found
  ) AS o
  WHERE NOT o.found
    OR (NOT r.is_prefix AND EXISTS (
      SELECT 1 FROM public.media_assets AS a WHERE a.storage_path = r.storage_key AND a.deleted_at IS NOT NULL
    ))
  ORDER BY r.entity_type, r.entity_id, r.field, r.position;
END;
$$;

-- What the bucket really holds (thumbnails, old versions and files outside the library included): the quota counts it.
CREATE OR REPLACE FUNCTION public.media_bucket_size()
RETURNS TABLE (objects bigint, bytes bigint)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.media_owner_only();
  RETURN QUERY
  SELECT count(*)::bigint, coalesce(sum((so.metadata ->> 'size')::bigint), 0)::bigint
  FROM storage.objects AS so WHERE so.bucket_id = 'media';
END;
$$;

-- Keep one file of a set with the same bytes: every reference to the others (and to their old versions) is
-- rewritten to the kept file's key, then the others go to the Trash. Returns how many references changed.
-- not_found: the kept file is not a live file with a checksum. not_duplicate: a file differs or is not live.
-- in_repo: a repository file loads it; those references cannot be rewritten here.
CREATE OR REPLACE FUNCTION public.media_merge(p_keep uuid, p_drop uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_keep public.media_assets;
  v_drop public.media_assets;
  v_key text;
  n integer := 0;
BEGIN
  PERFORM private.media_owner_only();
  SELECT * INTO v_keep FROM public.media_assets
  WHERE id = p_keep AND status = 'ready' AND deleted_at IS NULL AND checksum_sha256 IS NOT NULL
  FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'not_found' USING ERRCODE = '22023';
  END IF;
  FOR v_drop IN
    SELECT * FROM public.media_assets WHERE id = ANY (coalesce(p_drop, '{}')) AND id <> p_keep ORDER BY name FOR UPDATE
  LOOP
    IF v_drop.deleted_at IS NOT NULL OR v_drop.status <> 'ready'
      OR v_drop.checksum_sha256 IS DISTINCT FROM v_keep.checksum_sha256 THEN
      RAISE EXCEPTION 'not_duplicate' USING ERRCODE = '22023', DETAIL = v_drop.name;
    END IF;
    IF EXISTS (
      SELECT 1 FROM public.media_static_refs AS s
      WHERE s.key_prefix = v_drop.storage_path
        OR left(v_drop.storage_path, length(s.key_prefix) + 1) = s.key_prefix || '/'
    ) THEN
      RAISE EXCEPTION 'in_repo' USING ERRCODE = '22023', DETAIL = v_drop.name;
    END IF;
    n := n + private.media_rewrite_refs(v_drop.storage_path, v_keep.storage_path);
    FOR v_key IN SELECT v.storage_path FROM public.media_asset_versions AS v WHERE v.asset_id = v_drop.id LOOP
      n := n + private.media_rewrite_refs(v_key, v_keep.storage_path);
    END LOOP;
    PERFORM private.media_trash_item('asset', v_drop.id);
  END LOOP;
  PERFORM private.media_audit('merge', 'asset', p_keep, jsonb_build_object('dropped', p_drop, 'references', n));
  RETURN n;
END;
$$;

REVOKE ALL ON FUNCTION public.media_broken_refs(), public.media_bucket_size(), public.media_merge(uuid, uuid[])
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.media_broken_refs(), public.media_bucket_size(), public.media_merge(uuid, uuid[])
  TO authenticated;
