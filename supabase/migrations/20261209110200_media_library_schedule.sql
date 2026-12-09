-- Media Library: storage read for the owner and the daily purge (D75; owner-approved 2026-12-09; local only, D28).

-- Copy, upsert and list in Storage need SELECT on the object rows. Downloads stay public (the bucket is public).
DROP POLICY IF EXISTS media_owner_select ON storage.objects;
CREATE POLICY media_owner_select ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'media' AND private.is_owner());

CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;

-- Daily at 03:17 UTC. The function's URL and shared secret live in Vault (names media_purge_url and
-- media_purge_secret); until both exist the call is skipped. Setup: docs/features/media-library/README.md §6.
SELECT cron.schedule(
  'media-purge-daily',
  '17 3 * * *',
  $job$
  SELECT net.http_post(
    url := u.decrypted_secret,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-media-purge-secret', s.decrypted_secret),
    body := '{}'::jsonb
  )
  FROM vault.decrypted_secrets AS u, vault.decrypted_secrets AS s
  WHERE u.name = 'media_purge_url' AND s.name = 'media_purge_secret';
  $job$
);
