import type { CategoryRow, ProjectRow } from '../../content/schema';
import { MonthInput } from '../kit/month-input';
import { dateColumnToMonth, monthToDateColumn } from '../kit/month-value';
import { TextArrayInput } from '../kit/text-array-input';

import { Field } from './project-form-field';
import { LinksFields, ToggleField } from './project-form-view-parts';
import { projectsText } from './projects-text';

export { ProjectFormCardPanel } from './project-form-card-panel';
export { ProjectFormPagePanel } from './project-form-page-panel';

type PanelProps = {
  draft: ProjectRow;
  categories: CategoryRow[];
  errors: Record<string, string>;
  saving: boolean;
  onField: (path: string, value: unknown) => void;
};

type BasicsPanelProps = PanelProps & {
  metricsText: string;
  metricsError: string | null;
  onMetricsText: (value: string) => void;
};

export function ProjectFormBasicsPanel({
  draft,
  categories,
  errors,
  metricsText,
  metricsError,
  onField,
  onMetricsText,
}: BasicsPanelProps) {
  return (
    <section className="card">
      <div className="card__body">
        <div className="row">
          <Field label={projectsText.fields.title} required error={errors.title}>
            <input className="input" value={draft.title} onChange={(e) => onField('title', e.target.value)} />
          </Field>
          <Field label={projectsText.fields.slug} required error={errors.slug}>
            <input className="input" value={draft.slug} onChange={(e) => onField('slug', e.target.value)} />
          </Field>
        </div>
        <div className="row">
          <Field label={projectsText.fields.category} required error={errors.category_id}>
            <select
              className="select"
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
            <input className="input" value={draft.engine} onChange={(e) => onField('engine', e.target.value)} />
          </Field>
        </div>
        <div className="row">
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
        <div className="row">
          <Field label={projectsText.fields.teamSize}>
            <input
              type="number"
              className="input"
              value={draft.team_size ?? ''}
              onChange={(e) => onField('team_size', e.target.value ? Number(e.target.value) : null)}
            />
          </Field>
          <Field label={projectsText.fields.tech}>
            <TextArrayInput values={draft.tech} onChange={(v) => onField('tech', v)} addLabel={projectsText.addTech} />
          </Field>
        </div>
        <LinksFields draft={draft} onField={onField} />
        <div className="field">
          <ToggleField
            label={projectsText.fields.featured}
            checked={draft.featured}
            onChange={(v) => onField('featured', v)}
          />
        </div>
        <Field label={projectsText.fields.metrics} error={metricsError ?? errors.metrics}>
          <textarea
            className="textarea"
            style={{ minHeight: 'var(--size-admin-note)', fontFamily: 'var(--font-mono)' }}
            value={metricsText}
            onChange={(e) => onMetricsText(e.target.value)}
          />
        </Field>
      </div>
    </section>
  );
}
