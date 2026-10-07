import { useCallback, useId, useState } from 'react';

import type { SkillGroup, SkillRow } from '../../content/schema';

import { AboutField } from './about-field';
import { AboutFormActions } from './about-form-actions';
import { SkillIconPreviewField } from './skill-icon-preview-field';
import { SKILL_GROUPS } from './skill-group-filter';
import { aboutText } from './about-text';

type SkillsFormViewProps = {
  draft: SkillRow;
  errors: Record<string, string>;
  busy?: boolean;
  showDelete?: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete?: () => void;
};

export function SkillsFormView({
  draft,
  errors,
  busy,
  showDelete,
  onField,
  onSave,
  onDiscard,
  onDelete,
}: SkillsFormViewProps) {
  const uid = useId();
  const [iconBlocked, setIconBlocked] = useState(false);
  const onIconInvalid = useCallback((blocked: boolean) => setIconBlocked(blocked), []);

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (iconBlocked) return;
        onSave();
      }}
    >
      <AboutField label={aboutText.name} htmlFor={`${uid}-name`} hint={aboutText.hints.skillName} error={errors.name}>
        <input
          className="input"
          id={`${uid}-name`}
          name="name"
          value={draft.name}
          onChange={(e) => onField('name', e.target.value)}
        />
      </AboutField>
      <AboutField label={aboutText.group} htmlFor={`${uid}-group`} error={errors.group}>
        <select
          className="select"
          id={`${uid}-group`}
          name="group"
          value={draft.group}
          onChange={(e) => onField('group', e.target.value as SkillGroup)}
        >
          {SKILL_GROUPS.map((g) => (
            <option key={g} value={g}>
              {aboutText.groups[g]}
            </option>
          ))}
        </select>
      </AboutField>
      <SkillIconPreviewField draft={draft} error={errors.icon} onField={onField} onIconInvalid={onIconInvalid} />
      <AboutField label={aboutText.mark} htmlFor={`${uid}-mark`} hint={aboutText.hints.skillMark} error={errors.mark}>
        <input
          className="input"
          id={`${uid}-mark`}
          name="mark"
          maxLength={3}
          placeholder="C#"
          value={draft.mark ?? ''}
          onChange={(e) => onField('mark', e.target.value || null)}
        />
      </AboutField>
      <AboutField label={aboutText.uploadIcon} htmlFor={`${uid}-icon-file`} hint={aboutText.hints.skillUpload}>
        <input className="input" type="file" id={`${uid}-icon-file`} name="icon_file" accept="image/svg+xml" disabled />
      </AboutField>
      <label className="switch" style={{ marginBottom: 'var(--space-2)' }}>
        <input
          type="checkbox"
          checked={draft.featured}
          onChange={(e) => onField('featured', e.target.checked)}
        />
        {aboutText.featuredOnStage3}
      </label>
      <p className="field__hint">{aboutText.hints.skillFeatured}</p>
      <AboutFormActions busy={busy} onDiscard={onDiscard} onDelete={showDelete ? onDelete : undefined} />
    </form>
  );
}