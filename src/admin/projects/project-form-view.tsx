import type { CategoryRow, ProjectRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
import { MonthInput } from '../kit/month-input';
import { dateColumnToMonth, monthToDateColumn } from '../kit/month-value';
import { TextArrayInput } from '../kit/text-array-input';

import { ProjectHighlightsInput } from './project-highlights-input';
import {
  FormActions,
  I18nOptionalField,
  inputClass,
  LinksFields,
  ToggleField,
} from './project-form-view-parts';
import { projectsText } from './projects-text';

export type ProjectFormViewProps = {
  draft: ProjectRow;
  categories: CategoryRow[];
  errors: Record<string, string>;
  metricsText: string;
  metricsError: string | null;
  saving: boolean;
  onField: (path: string, value: unknown) => void;
  onMetricsText: (value: string) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete: () => void;
};

export function ProjectFormView({
  draft,
  categories,
  errors,
  metricsText,
  metricsError,
  saving,
  onField,
  onMetricsText,
  onSave,
  onDiscard,
  onDelete,
}: ProjectFormViewProps) {
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <Field label={projectsText.fields.slug} required error={errors.slug}>
        <input
          className={inputClass}
          value={draft.slug}
          onChange={(e) => onField('slug', e.target.value)}
        />
      </Field>
      <Field label={projectsText.fields.title} required error={errors.title}>
        <input
          className={inputClass}
          value={draft.title}
          onChange={(e) => onField('title', e.target.value)}
        />
      </Field>
      <Field label={projectsText.fields.headline} required error={errors['headline.en']}>
        <I18nTextInput
          value={draft.headline}
          onChange={(v) => onField('headline', v)}
          required
          enId="project-headline-en"
          viId="project-headline-vi"
        />
      </Field>
      <I18nOptionalField
        label={projectsText.fields.role}
        value={draft.role}
        onChange={(v) => onField('role', v)}
        error={errors['role.en']}
        enId="project-role-en"
        viId="project-role-vi"
      />
      <I18nOptionalField
        label={projectsText.fields.summary}
        value={draft.summary}
        onChange={(v) => onField('summary', v)}
        multiline
        enId="project-summary-en"
        viId="project-summary-vi"
      />
      <I18nOptionalField
        label={projectsText.fields.outcome}
        value={draft.outcome}
        onChange={(v) => onField('outcome', v)}
        multiline
        enId="project-outcome-en"
        viId="project-outcome-vi"
      />
      <I18nOptionalField
        label={projectsText.fields.teamNote}
        value={draft.team_note}
        onChange={(v) => onField('team_note', v)}
        multiline
        enId="project-team-note-en"
        viId="project-team-note-vi"
      />
      <Field label={projectsText.fields.category} required error={errors.category_id}>
        <select
          className={inputClass}
          value={draft.category_id}
          onChange={(e) => onField('category_id', e.target.value)}
        >
          <option value="">—</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.label.en}
            </option>
          ))}
        </select>
      </Field>
      <Field label={projectsText.fields.engine} required error={errors.engine}>
        <input className={inputClass} value={draft.engine} onChange={(e) => onField('engine', e.target.value)} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={projectsText.fields.startedOn} required error={errors.started_on}>
          <MonthInput
            value={dateColumnToMonth(draft.started_on)}
            onChange={(month) => onField('started_on', monthToDateColumn(month) ?? '')}
          />
        </Field>
        <Field label={projectsText.fields.endedOn}>
          <MonthInput
            allowPresent
            value={dateColumnToMonth(draft.ended_on)}
            onChange={(month) => onField('ended_on', monthToDateColumn(month))}
          />
        </Field>
      </div>
      <Field label={projectsText.fields.teamSize}>
        <input
          type="number"
          className={inputClass}
          value={draft.team_size ?? ''}
          onChange={(e) => onField('team_size', e.target.value ? Number(e.target.value) : null)}
        />
      </Field>
      <Field label={projectsText.fields.tech}>
        <TextArrayInput values={draft.tech} onChange={(v) => onField('tech', v)} addLabel={projectsText.addTech} />
      </Field>
      <LinksFields draft={draft} onField={onField} />
      <ToggleField
        label={projectsText.fields.featured}
        checked={draft.featured}
        onChange={(v) => onField('featured', v)}
      />
      <ToggleField
        label={projectsText.fields.published}
        checked={draft.published}
        onChange={(v) => onField('published', v)}
      />
      <Field label={projectsText.fields.highlights}>
        <ProjectHighlightsInput
          values={draft.highlights}
          onChange={(v) => onField('highlights', v)}
        />
      </Field>
      <Field label={projectsText.fields.metrics} error={metricsError ?? errors.metrics}>
        <textarea
          className={`${inputClass} min-h-32 font-mono text-xs`}
          value={metricsText}
          onChange={(e) => onMetricsText(e.target.value)}
        />
      </Field>
      <FormActions saving={saving} onDiscard={onDiscard} onDelete={onDelete} />
    </form>
  );
}