import { useList } from '@refinedev/core';

import { profileRowSchema, type ProfileRow } from '../../content/schema';
import { PanelToolbar } from '../projects/panel-toolbar';
import { useZodForm } from '../kit/use-zod-form';

import { aboutText } from './about-text';
import { SkeletonForm } from '../kit/skeleton-form';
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
    return <SkeletonForm label={aboutText.profileLoading} fields={6} />;
  }
  if (query.isError) {
    return (
      <p className="note note--bad" role="alert">
        {aboutText.loadError}
      </p>
    );
  }
  if (!row || !form.draft) {
    return <p className="muted">{aboutText.profileMissing}</p>;
  }

  return (
    <>
      <PanelToolbar intro={aboutText.intro.profile} />
      <ProfileFormView
        draft={form.draft}
        errors={form.errors}
        busy={form.formLoading}
        onField={form.setField}
        onSave={() => void form.save()}
        onDiscard={form.discard}
      />
    </>
  );
}
