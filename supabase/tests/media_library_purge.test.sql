BEGIN;

SELECT plan(6);

TRUNCATE public.media_assets, public.media_folders, public.media_audit_log CASCADE;
UPDATE public.media_settings SET max_versions = 2;

-- Trashed past its date: its object, thumbnail and old version go.
INSERT INTO public.media_assets (id, name, storage_path, thumbnail_path, status, deleted_at, purge_after, trash_root)
VALUES ('11111111-1111-1111-1111-111111111111', 'gone.png', 'portfolio/assets/1/2.png', 'portfolio/assets/1/thumb.webp',
  'ready', now() - interval '31 days', now() - interval '1 day', '11111111-1111-1111-1111-111111111111');
INSERT INTO public.media_asset_versions (asset_id, version, storage_path) VALUES
  ('11111111-1111-1111-1111-111111111111', 1, 'portfolio/assets/1/1.png'),
  ('11111111-1111-1111-1111-111111111111', 2, 'portfolio/assets/1/2.png');

-- In the trash but not yet due: kept.
INSERT INTO public.media_assets (id, name, storage_path, status, deleted_at, purge_after, trash_root)
VALUES ('22222222-2222-2222-2222-222222222222', 'later.png', 'portfolio/v4/later.png', 'ready', now(),
  now() + interval '29 days', '22222222-2222-2222-2222-222222222222');

-- Live with four versions and max_versions = 2: versions 1 and 2 go, 3 and 4 stay.
INSERT INTO public.media_assets (id, name, storage_path, current_version, status)
VALUES ('33333333-3333-3333-3333-333333333333', 'live.png', 'portfolio/assets/3/4.png', 4, 'ready');
INSERT INTO public.media_asset_versions (asset_id, version, storage_path) VALUES
  ('33333333-3333-3333-3333-333333333333', 1, 'portfolio/assets/3/1.png'),
  ('33333333-3333-3333-3333-333333333333', 2, 'portfolio/assets/3/2.png'),
  ('33333333-3333-3333-3333-333333333333', 3, 'portfolio/assets/3/3.png'),
  ('33333333-3333-3333-3333-333333333333', 4, 'portfolio/assets/3/4.png');

-- An upload abandoned two days ago.
INSERT INTO public.media_assets (id, name, storage_path, status, created_at)
VALUES ('44444444-4444-4444-4444-444444444444', 'half.png', 'portfolio/assets/4/1.png', 'pending', now() - interval '2 days');

SET LOCAL ROLE service_role;
CREATE TEMP TABLE due AS SELECT public.media_purge_due() AS d;

SELECT is(
  (SELECT jsonb_agg(x ORDER BY x) FROM due, jsonb_array_elements_text(d -> 'asset_ids') AS x),
  '["11111111-1111-1111-1111-111111111111", "44444444-4444-4444-4444-444444444444"]'::jsonb,
  'due: the trashed asset past its date and the abandoned upload'
);
SELECT is(
  (SELECT jsonb_agg(x ORDER BY x) FROM due, jsonb_array_elements_text(d -> 'object_keys') AS x),
  '["portfolio/assets/1/1.png", "portfolio/assets/1/2.png", "portfolio/assets/1/thumb.webp",
    "portfolio/assets/3/1.png", "portfolio/assets/3/2.png", "portfolio/assets/4/1.png"]'::jsonb,
  'objects: every key of the due assets and the versions past the limit, nothing that stays'
);
SELECT is(
  (SELECT jsonb_agg(x ORDER BY x) FROM due, jsonb_array_elements_text(d -> 'version_keys') AS x),
  '["portfolio/assets/3/1.png", "portfolio/assets/3/2.png"]'::jsonb,
  'old versions of a live asset'
);

SELECT lives_ok(
  $$ SELECT public.media_purge_done(
       ARRAY(SELECT x::uuid FROM due, jsonb_array_elements_text(d -> 'asset_ids') AS x),
       ARRAY[]::uuid[],
       ARRAY(SELECT x FROM due, jsonb_array_elements_text(d -> 'version_keys') AS x)) $$,
  'record the purge'
);
SELECT is((SELECT count(*)::int FROM public.media_assets), 2, 'two assets remain');
SELECT is((SELECT count(*)::int FROM public.media_audit_log WHERE action = 'purge'), 1, 'the purge is logged');

SELECT * FROM finish();
ROLLBACK;
