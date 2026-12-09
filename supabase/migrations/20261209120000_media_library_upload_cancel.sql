-- Media Library: give a name back when the owner cancels an upload (D73; local only, D28).
-- media_upload_begin reserves the name with a pending row; without this the name stays taken until the daily
-- purge drops pending rows older than a day. Only pending rows go; a ready file is never touched here.
CREATE OR REPLACE FUNCTION public.media_upload_cancel(p_asset_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  PERFORM private.media_owner_only();
  DELETE FROM public.media_assets WHERE id = p_asset_id AND status = 'pending';
END;
$$;

REVOKE ALL ON FUNCTION public.media_upload_cancel(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.media_upload_cancel(uuid) TO authenticated;
