import { useId } from 'react';

import type { EducationRow } from '../../content/schema';

import { AboutBiField } from './about-bi-field';
import { AboutDateRange } from './about-date-range';
import { AboutField } from './about-field';
import { AboutFormActions } from './about-form-actions';
import { aboutText } from './about-text';

type EducationFormViewProps = {
  draft: EducationRow;
  errors: Record<string, string>;
  busy?: boolean;
  showDelete?: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete?: () => void;
};

export function EducationFormView({
  draft,
  errors,
  busy,
  showDelete,
  onField,
  onSave,
  onDiscard,
  onDelete,
}: EducationFormViewProps) {
  const uid = useId();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <AboutField label={aboutText.school} htmlFor={`${uid}-school`} error={errors.school}>
        <input
          className="input"
          id={`${uid}-school`}
          value={draft.school}
          onChange={(e) => onField('school', e.target.value)}
        />
      </AboutField>
      <AboutBiField
        label={aboutText.degree}
        value={draft.degree}
        error={errors.degree}
        onChange={(v) => onField('degree', v)}
      />
      <AboutDateRange
        startedOn={draft.started_on}
        endedOn={draft.ended_on}
        errors={errors}
        onField={onField}
      />
      <AboutBiField
        label={aboutText.fieldOfStudy}
        value={draft.note ?? { en: '' }}
        hint={aboutText.hints.fieldOfStudy}
        error={errors.note}
        onChange={(v) => onField('note', v)}
      />
      <p className="note">{aboutText.hints.educationYears}</p>
      <AboutFormActions busy={busy} onDiscard={onDiscard} onDelete={showDelete ? onDelete : undefined} />
    </form>
  );
}
