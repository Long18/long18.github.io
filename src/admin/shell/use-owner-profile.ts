import { useGetIdentity, useList } from '@refinedev/core';

import { type ProfileRow } from '../../content/schema';

/** Owner line in the shell: display name from profile, else the signed-in email. */
export function useOwnerProfile() {
  const { data: identity } = useGetIdentity<{ email?: string }>();
  const { query } = useList<ProfileRow>({
    resource: 'profile',
    pagination: { mode: 'off' },
  });
  const email = identity?.email ?? '';
  const profileName = query.data?.data?.[0]?.display_name?.trim() ?? '';
  const displayName = profileName || email || 'Owner';
  const avatarSource = profileName || email;
  const avatarLetter = avatarSource.trim().charAt(0).toUpperCase() || 'W';
  return { displayName, avatarLetter };
}