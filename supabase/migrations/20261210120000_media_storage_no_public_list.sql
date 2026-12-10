-- Anyone with the anon key could list every key in the public `media` bucket, trashed files and files behind
-- share passwords included (D82, owner approved 2026-12-10). Public object URLs do not need a SELECT policy;
-- the owner keeps media_owner_select. Hosted never had this policy, so there it changes nothing.
DROP POLICY IF EXISTS media_public_read ON storage.objects;
