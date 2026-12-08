export type VisitorIdentity = { name: string | null; avatarUrl: string | null };

/**
 * Pictures only from Google's and GitHub's image hosts: a visitor can rewrite their own `user_metadata`, and any other
 * URL would make the owner's browser fetch it. `owner_visitor_identities` applies the same rule in SQL.
 */
const AVATAR_HOST = /^https:\/\/([a-z0-9-]+\.)*(googleusercontent|githubusercontent)\.com\//i;
const NAME_MAX = 80;

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);

/** The name and picture a Google or GitHub sign-in puts in Supabase's `user_metadata`; null for an email sign-in. */
export function identityFromMetadata(meta: Record<string, unknown> | null | undefined): VisitorIdentity {
  const name = text(meta?.full_name) ?? text(meta?.name) ?? text(meta?.user_name);
  const avatar = text(meta?.avatar_url) ?? text(meta?.picture);
  return { name: name?.slice(0, NAME_MAX) ?? null, avatarUrl: avatar && AVATAR_HOST.test(avatar) ? avatar : null };
}
