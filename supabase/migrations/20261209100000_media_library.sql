-- Media Library (D73, local only until the owner applies it remotely, D28).
-- Folders are rows, not storage prefixes: renaming or moving never touches an object, so no public URL changes.
-- Content keeps full public URLs; usage is found by reading the object key out of each reference (D74).

CREATE TABLE public.media_folders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id uuid REFERENCES public.media_folders (id) ON DELETE CASCADE,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  purge_after timestamptz,
  CONSTRAINT media_folders_name_ok CHECK (
    char_length(name) BETWEEN 1 AND 255 AND name = btrim(name) AND name !~ '[/\\:*?"<>|]'
  ),
  CONSTRAINT media_folders_not_self CHECK (parent_id IS DISTINCT FROM id)
);

CREATE UNIQUE INDEX media_folders_unique_name
  ON public.media_folders (coalesce(parent_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  WHERE deleted_at IS NULL;

CREATE TABLE public.media_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  folder_id uuid REFERENCES public.media_folders (id) ON DELETE SET NULL,
  name text NOT NULL,
  storage_path text NOT NULL UNIQUE,
  mime_type text,
  size_bytes bigint,
  width integer,
  height integer,
  checksum_sha256 text,
  thumbnail_path text,
  current_version integer NOT NULL DEFAULT 1,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  deleted_at timestamptz,
  purge_after timestamptz,
  CONSTRAINT media_assets_status_ok CHECK (status IN ('pending', 'ready')),
  CONSTRAINT media_assets_name_ok CHECK (
    char_length(name) BETWEEN 1 AND 255 AND name = btrim(name) AND name !~ '[/\\:*?"<>|]'
  )
);

CREATE UNIQUE INDEX media_assets_unique_name
  ON public.media_assets (coalesce(folder_id, '00000000-0000-0000-0000-000000000000'::uuid), lower(name))
  WHERE deleted_at IS NULL;
CREATE INDEX media_assets_folder ON public.media_assets (folder_id) WHERE deleted_at IS NULL;
CREATE INDEX media_assets_checksum ON public.media_assets (checksum_sha256) WHERE checksum_sha256 IS NOT NULL;

CREATE TABLE public.media_asset_versions (
  asset_id uuid NOT NULL REFERENCES public.media_assets (id) ON DELETE CASCADE,
  version integer NOT NULL,
  storage_path text NOT NULL UNIQUE,
  size_bytes bigint,
  checksum text,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (asset_id, version)
);

-- Files in the repository (public/Games/*) that load objects by key or by key prefix.
CREATE TABLE public.media_static_refs (
  key_prefix text NOT NULL,
  source_file text NOT NULL,
  PRIMARY KEY (key_prefix, source_file)
);

CREATE TABLE public.media_audit_log (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  action text NOT NULL,
  target_type text NOT NULL,
  target_id uuid,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX media_audit_log_created ON public.media_audit_log (created_at DESC);

CREATE TABLE public.media_settings (
  id boolean PRIMARY KEY DEFAULT true CHECK (id),
  trash_retention_days integer NOT NULL DEFAULT 30 CHECK (trash_retention_days BETWEEN 1 AND 365),
  max_versions integer NOT NULL DEFAULT 10 CHECK (max_versions BETWEEN 1 AND 100)
);

INSERT INTO public.media_settings (id) VALUES (true);

CREATE OR REPLACE FUNCTION public.set_media_row_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER media_folders_updated_at BEFORE UPDATE ON public.media_folders
  FOR EACH ROW EXECUTE FUNCTION public.set_media_row_updated_at();
CREATE TRIGGER media_assets_updated_at BEFORE UPDATE ON public.media_assets
  FOR EACH ROW EXECUTE FUNCTION public.set_media_row_updated_at();

-- The object key inside the `media` bucket for a stored reference: a full public URL or a bare key.
CREATE OR REPLACE FUNCTION public.media_key(ref text)
RETURNS text
LANGUAGE sql
IMMUTABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN ref IS NULL OR btrim(ref) = '' THEN NULL
    WHEN ref ~ '^https?://' THEN
      nullif(split_part(substring(ref FROM '/storage/v1/object/public/media/(.*)$'), '?', 1), '')
    WHEN ref ~ '^/' THEN NULL
    ELSE split_part(ref, '?', 1)
  END;
$$;

-- Every reference to a bucket object held by content or by the repository.
CREATE VIEW public.media_ref
WITH (security_invoker = true) AS
  SELECT public.media_key(m.path) AS storage_key, false AS is_prefix, 'project'::text AS entity_type,
    m.project_id AS entity_id, m.slot::text AS field, m.block_id, m.id AS row_id, m.sort AS position
  FROM public.project_media AS m WHERE public.media_key(m.path) IS NOT NULL
  UNION ALL
  SELECT public.media_key(m.poster_path), false, 'project', m.project_id, m.slot::text || '_poster', m.block_id,
    m.id, m.sort
  FROM public.project_media AS m WHERE public.media_key(m.poster_path) IS NOT NULL
  UNION ALL
  SELECT public.media_key(p.avatar_path), false, 'profile', p.id::text, 'avatar', NULL, p.id::text, 0
  FROM public.profile AS p WHERE public.media_key(p.avatar_path) IS NOT NULL
  UNION ALL
  SELECT public.media_key(p.resume_path), false, 'profile', p.id::text, 'resume', NULL, p.id::text, 0
  FROM public.profile AS p WHERE public.media_key(p.resume_path) IS NOT NULL
  UNION ALL
  SELECT public.media_key(s.icon_path), false, 'skill', s.id::text, 'icon', NULL, s.id::text, s.sort
  FROM public.skill AS s WHERE public.media_key(s.icon_path) IS NOT NULL
  UNION ALL
  SELECT public.media_key(e.model_path), false, 'explore_map', e.id::text, 'model', NULL, e.id::text, 0
  FROM public.explore_map AS e WHERE public.media_key(e.model_path) IS NOT NULL
  UNION ALL
  SELECT r.key_prefix, true, 'static', r.source_file, 'file', NULL, r.source_file, 0
  FROM public.media_static_refs AS r;

-- Where each asset is used. Updates itself when content is saved: no usage table to keep in step.
CREATE VIEW public.media_usage
WITH (security_invoker = true) AS
  SELECT a.id AS asset_id, r.entity_type, r.entity_id, r.field, r.block_id, r.row_id, r.position
  FROM public.media_ref AS r
  JOIN public.media_assets AS a
    ON a.storage_path = r.storage_key
    OR (r.is_prefix AND a.storage_path LIKE r.storage_key || '/%');

ALTER TABLE public.media_folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_asset_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_static_refs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_audit_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.media_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY media_folders_owner_all ON public.media_folders FOR ALL TO authenticated
  USING (private.is_owner()) WITH CHECK (private.is_owner());
CREATE POLICY media_assets_owner_all ON public.media_assets FOR ALL TO authenticated
  USING (private.is_owner()) WITH CHECK (private.is_owner());
CREATE POLICY media_asset_versions_owner_all ON public.media_asset_versions FOR ALL TO authenticated
  USING (private.is_owner()) WITH CHECK (private.is_owner());
CREATE POLICY media_static_refs_owner_all ON public.media_static_refs FOR ALL TO authenticated
  USING (private.is_owner()) WITH CHECK (private.is_owner());
-- The log is written only by the media functions; the owner reads it.
CREATE POLICY media_audit_log_owner_select ON public.media_audit_log FOR SELECT TO authenticated
  USING (private.is_owner());
CREATE POLICY media_settings_owner_select ON public.media_settings FOR SELECT TO authenticated
  USING (private.is_owner());
CREATE POLICY media_settings_owner_update ON public.media_settings FOR UPDATE TO authenticated
  USING (private.is_owner()) WITH CHECK (private.is_owner());

REVOKE ALL ON public.media_folders, public.media_assets, public.media_asset_versions, public.media_static_refs,
  public.media_audit_log, public.media_settings, public.media_ref, public.media_usage FROM anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.media_folders, public.media_assets, public.media_asset_versions,
  public.media_static_refs TO authenticated;
GRANT SELECT ON public.media_audit_log, public.media_ref, public.media_usage TO authenticated;
GRANT SELECT, UPDATE ON public.media_settings TO authenticated;
-- The backfill script and the purge function run as service_role.
GRANT ALL ON public.media_folders, public.media_assets, public.media_asset_versions, public.media_static_refs,
  public.media_audit_log, public.media_settings TO service_role;
GRANT SELECT ON public.media_ref, public.media_usage TO service_role;

-- Keys of trashed assets, for the snapshot build (anon key) to leave their media out: the site then shows its
-- own empty state until the asset is restored (D75). Keys of a public bucket reveal nothing new.
CREATE OR REPLACE FUNCTION public.media_trashed_keys()
RETURNS SETOF text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT a.storage_path FROM public.media_assets AS a WHERE a.deleted_at IS NOT NULL;
$$;

REVOKE ALL ON FUNCTION public.media_trashed_keys() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.media_trashed_keys() TO anon, authenticated;
