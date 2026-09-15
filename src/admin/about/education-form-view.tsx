import type { EducationRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
import { MonthInput } from '../kit/month-input';
import { dateColumnToMonth, monthToDateColumn } from '../kit/month-value';
import { RecordFormToolbar } from '../kit/record-dialog';
import { aboutText } from './about-text';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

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
  return (
    <div className="space-y-4">
      <Field label={aboutText.school} required error={errors.school}>
        <input
          className={inputClass}
          value={draft.school}
          onChange={(e) => onField('school', e.target.value)}
        />
      </Field>
      <Field label={aboutText.degree} required error={errors.degree}>
        <I18nTextInput
          value={draft.degree}
          required
          onChange={(v) => onField('degree', v)}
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
      <Field label={aboutText.note} error={errors.note}>
        <I18nTextInput
          value={draft.note ?? { en: '' }}
          onChange={(v) => onField('note', v)}
          multiline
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