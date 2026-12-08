import { useGetIdentity, useList } from '@refinedev/core';

import { type ProfileRow } from '../../content/schema';

/** Owner line in the shell: display name from profile, else the sign-in provider's name, else the email. */
export function useOwnerProfile() {
  const { data: identity } = useGetIdentity<{ email?: string; name?: string; avatar?: string | null }>();
  const { query } = useList<ProfileRow>({
    resource: 'profile',
    pagination: { mode: 'off' },
  });
  const email = identity?.email ?? '';
  const profileName = query.data?.data?.[0]?.display_name?.trim() ?? '';
  const displayName = profileName || identity?.name || email || 'Owner';
  return { displayName, avatarUrl: identity?.avatar ?? null };
}