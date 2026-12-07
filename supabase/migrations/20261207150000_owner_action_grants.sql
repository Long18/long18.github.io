-- fix_remaining_function_permissions (applied remotely 2026-12-07) revoked EXECUTE from authenticated on the
-- owner action RPCs, so the admin's delete, reset XP and ignore buttons failed with 403.
-- Each function checks private.is_owner() itself, so authenticated may call them; anon may not.
GRANT EXECUTE ON FUNCTION public.owner_delete_visitor_data(text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_reset_player_xp(uuid) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_ignore_visitor(uuid, text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.owner_unignore_visitor(uuid) TO authenticated;
