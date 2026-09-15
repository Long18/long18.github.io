import type { ExperienceRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextArrayInput } from '../kit/i18n-text-array-input';
import { I18nTextInput } from '../kit/i18n-text-input';
import { MonthInput } from '../kit/month-input';
import { dateColumnToMonth, monthToDateColumn } from '../kit/month-value';
import { TextArrayInput } from '../kit/text-array-input';

import { RecordFormToolbar } from '../kit/record-dialog';
import { aboutText } from './about-text';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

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
  return (
    <div className="space-y-4">
      <Field label={aboutText.company} required error={errors.company}>
        <input
          className={inputClass}
          value={draft.company}
          onChange={(e) => onField('company', e.target.value)}
        />
      </Field>
      <Field label={aboutText.role} required error={errors.role}>
        <I18nTextInput
          value={draft.role}
          required
          onChange={(v) => onField('role', v)}
        />
      </Field>
      <Field label={aboutText.startedOn} required error={errors.started_on}>
        <MonthInput
          value={dateColumnToMonth(draft.started_on)}
          onChange={(m) => onField('started_on', monthToDateColumn(m) ?? '')}
        />
      </Field>
      <Field label={aboutText.endedOn} error={errors.ended_on}>
        <MonthInput
          value={dateColumnToMonth(draft.ended_on)}
          allowPresent
          onChange={(m) =>
            onField('ended_on', m.trim() ? monthToDateColumn(m) : null)
          }
        />
      </Field>
      <Field label={aboutText.summary} error={errors.summary}>
        <I18nTextInput
          value={draft.summary ?? { en: '' }}
          onChange={(v) => onField('summary', v)}
          multiline
        />
      </Field>
      <Field label={aboutText.highlights}>
        <I18nTextArrayInput
          values={draft.highlights}
          addLabel={aboutText.addHighlight}
          onChange={(v) => onField('highlights', v)}
        />
      </Field>
      <Field label={aboutText.tech}>
        <TextArrayInput
          values={draft.tech}
          addLabel={aboutText.addTech}
          onChange={(v) => onField('tech', v)}
        />
      </Field>
      <RecordFormToolbar
        onSave={onSave}
        onDiscard={onDiscard}
        onDelete={showDelete ? onDelete : undefined}
        busy={busy}
      />
    </div>
  );
}