import type { ProfileRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';

import { RecordFormToolbar } from '../kit/record-dialog';
import { aboutText } from './about-text';
import { ProfileLinksInput } from './profile-links-input';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

type ProfileFormViewProps = {
  draft: ProfileRow;
  errors: Record<string, string>;
  busy?: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
};

export function ProfileFormView({
  draft,
  errors,
  busy,
  onField,
  onSave,
  onDiscard,
}: ProfileFormViewProps) {
  return (
    <form
      className="mx-auto max-w-3xl space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <Field label={aboutText.displayName} required error={errors.display_name}>
        <input
          className={inputClass}
          value={draft.display_name}
          onChange={(e) => onField('display_name', e.target.value)}
        />
      </Field>
      <Field label={aboutText.fullName} required error={errors.full_name}>
        <input
          className={inputClass}
          value={draft.full_name}
          onChange={(e) => onField('full_name', e.target.value)}
        />
      </Field>
      <Field label={aboutText.role} required error={errors.role}>
        <I18nTextInput
          value={draft.role}
          required
          onChange={(v) => onField('role', v)}
        />
      </Field>
      <Field label={aboutText.location} required error={errors.location}>
        <I18nTextInput
          value={draft.location}
          required
          onChange={(v) => onField('location', v)}
        />
      </Field>
      <Field label={aboutText.statement} required error={errors.statement}>
        <I18nTextInput
          value={draft.statement}
          required
          multiline
          onChange={(v) => onField('statement', v)}
        />
      </Field>
      <Field label={aboutText.email} required error={errors.email}>
        <input
          type="email"
          className={inputClass}
          value={draft.email}
          onChange={(e) => onField('email', e.target.value)}
        />
      </Field>
      <Field label={aboutText.links}>
        <ProfileLinksInput
          links={draft.links}
          onChange={(links) => onField('links', links)}
        />
      </Field>
      <Field label={aboutText.avatarPath} error={errors.avatar_path}>
        <input
          className={inputClass}
          value={draft.avatar_path ?? ''}
          onChange={(e) => onField('avatar_path', e.target.value || null)}
        />
      </Field>
      <Field label={aboutText.resumePath} error={errors.resume_path}>
        <input
          className={inputClass}
          value={draft.resume_path ?? ''}
          onChange={(e) => onField('resume_path', e.target.value || null)}
        />
      </Field>
      <Field label={aboutText.resumeUrl} error={errors.resume_url}>
        <input
          className={inputClass}
          value={draft.resume_url ?? ''}
          onChange={(e) => onField('resume_url', e.target.value || null)}
        />
      </Field>
      <RecordFormToolbar onSave={onSave} onDiscard={onDiscard} busy={busy} />
    </form>
  );
}