import type { VisitorIdentity } from '../../visitor/visitor-identity';
import { supabaseClient } from '../supabase-client';

type IdentityRow = { user_id: string; display_name: string | null; avatar_url: string | null };

/**
 * Name and picture per signed-in visitor, from `owner_visitor_identities` (D71). Empty on any error: the admin
 * then shows "Visitor" and a letter, as before.
 */
export async function fetchVisitorIdentities(userIds: string[]): Promise<Map<string, VisitorIdentity>> {
  const client = supabaseClient;
  const ids = [...new Set(userIds)];
  if (!client || !ids.length) return new Map();
  const { data, error } = await client.rpc('owner_visitor_identities', { p_user_ids: ids });
  if (error || !Array.isArray(data)) return new Map();
  return new Map(
    (data as IdentityRow[]).map((row) => [row.user_id, { name: row.display_name, avatarUrl: row.avatar_url }]),
  );
}
