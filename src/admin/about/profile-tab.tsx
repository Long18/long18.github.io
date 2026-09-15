import { useList } from '@refinedev/core';

import { profileRowSchema, type ProfileRow } from '../../content/schema';
import { useZodForm } from '../kit/use-zod-form';

import { aboutText } from './about-text';
import { ProfileFormView } from './profile-form-view';

export function ProfileTab() {
  const { query } = useList<ProfileRow>({ resource: 'profile' });
  const row = query.data?.data?.[0];
  const id = row?.id;

  const form = useZodForm({
    resource: 'profile',
    id,
    schema: profileRowSchema,
    action: 'edit',
  });

  if (query.isLoading) {
    return <p className="text-sm text-zinc-400">{aboutText.profileLoading}</p>;
  }
  if (query.isError) {
    return <p className="text-sm text-red-400">{aboutText.loadError}</p>;
  }
  if (!row || !form.draft) {
    return <p className="text-sm text-zinc-500">{aboutText.profileMissing}</p>;
  }

  return (
    <ProfileFormView
      draft={form.draft}
      errors={form.errors}
      busy={form.formLoading}
      onField={form.setField}
      onSave={() => void form.save()}
      onDiscard={form.discard}
    />
  );
}