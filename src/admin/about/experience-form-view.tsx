import { useId } from 'react';

import type { ExperienceRow } from '../../content/schema';

import { AboutBiField } from './about-bi-field';
import { AboutBiPair } from './about-bi-pair';
import { AboutDateRange } from './about-date-range';
import { AboutField } from './about-field';
import { AboutFormActions } from './about-form-actions';
import { AboutListInput } from './about-list-input';
import { aboutText } from './about-text';

type ExperienceFormViewProps = {
  draft: ExperienceRow;
  errors: Record<string, string>;
  busy?: boolean;
  showDelete?: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete?: () => void;
};

export function ExperienceFormView({
  draft,
  errors,
  busy,
  showDelete,
  onField,
  onSave,
  onDiscard,
  onDelete,
}: ExperienceFormViewProps) {
  const uid = useId();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <AboutField label={aboutText.company} htmlFor={`${uid}-company`} error={errors.company}>
        <input
          className="input"
          id={`${uid}-company`}
          value={draft.company}
          onChange={(e) => onField('company', e.target.value)}
        />
      </AboutField>
      <AboutBiField
        label={aboutText.role}
        value={draft.role}
        error={errors.role}
        onChange={(v) => onField('role', v)}
      />
      <AboutDateRange
        startedOn={draft.started_on}
        endedOn={draft.ended_on}
        errors={errors}
        onField={onField}
      />
      <AboutBiField
        multiline
        label={aboutText.summary}
        value={draft.summary ?? { en: '' }}
        hint={aboutText.hints.summary}
        error={errors.summary}
        onChange={(v) => onField('summary', v)}
      />
      <AboutField label={aboutText.highlights} hint={aboutText.hints.highlights}>
        <AboutListInput
          values={draft.highlights}
          onChange={(v) => onField('highlights', v)}
          empty={{ en: '' }}
          addLabel={aboutText.addHighlight}
          renderItem={(value, set) => (
            <AboutBiPair label={aboutText.highlights} value={value} onChange={set} />
          )}
        />
      </AboutField>
      <AboutField label={aboutText.tech} hint={aboutText.hints.tech}>
        <AboutListInput
          values={draft.tech}
          onChange={(v) => onField('tech', v)}
          empty=""
          addLabel={aboutText.addTech}
          renderItem={(value, set) => (
            <input
              className="input"
              aria-label={aboutText.tech}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          )}
        />
      </AboutField>
      <AboutFormActions busy={busy} onDiscard={onDiscard} onDelete={showDelete ? onDelete : undefined} />
    </form>
  );
}
