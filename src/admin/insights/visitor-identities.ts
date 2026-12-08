import type { VisitorIdentity } from '../../visitor/visitor-identity';
import { supabaseClient } from '../supabase-client';

/** What the owner sees of a signed-in visitor: the account's email, and the provider's name and picture. */
export type AdminVisitorIdentity = VisitorIdentity & { email: string | null };

type IdentityRow = { user_id: string; email: string | null; display_name: string | null; avatar_url: string | null };

/**
 * Identity per signed-in visitor, from `owner_visitor_identities` (D71). Empty on any error: the admin then shows
 * "Visitor" and a letter, as before.
 */
export async function fetchVisitorIdentities(userIds: string[]): Promise<Map<string, AdminVisitorIdentity>> {
  const client = supabaseClient;
  const ids = [...new Set(userIds)];
  if (!client || !ids.length) return new Map();
  const { data, error } = await client.rpc('owner_visitor_identities', { p_user_ids: ids });
  if (error || !Array.isArray(data)) return new Map();
  return new Map(
    (data as IdentityRow[]).map((row) => [
      row.user_id,
      { email: row.email, name: row.display_name, avatarUrl: row.avatar_url },
    ]),
  );
}

/** The name to show: the provider's name, else the email (an email-link account has no name), else null. */
export function identityName(who: AdminVisitorIdentity | null | undefined): string | null {
  return who?.name || who?.email || null;
}

/** The email for a second line, when the name shown is not already the email. */
export function identityEmail(who: AdminVisitorIdentity | null | undefined): string | null {
  return who?.name && who.email ? who.email : null;
}
