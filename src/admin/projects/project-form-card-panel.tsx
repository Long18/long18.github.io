import type { ProjectMediaRow, ProjectMediaSlot, ProjectRow } from '../../content/schema';
import { Field } from './project-form-field';
import { I18nTextInput } from './project-form-i18n-input';
import { ProjectFormMediaSlot, type SlotMediaState } from './project-form-media-slot';
import { projectMediaLabels } from './project-media-labels';
import { ProjectHighlightsInput } from './project-highlights-input';
import { I18nOptionalField } from './project-form-view-parts';
import { projectsText } from './projects-text';

export type ProjectFormCardPanelProps = {
  draft: ProjectRow;
  errors: Record<string, string>;
  onField: (path: string, value: unknown) => void;
  projectId: string;
  media: ProjectMediaRow[];
  onMediaState: (slot: ProjectMediaSlot, state: SlotMediaState) => void;
  mediaDisabled?: boolean;
};

export function ProjectFormCardPanel({
  draft,
  errors,
  onField,
  projectId,
  media,
  onMediaState,
  mediaDisabled,
}: ProjectFormCardPanelProps) {
  return (
    <section className="card">
      <div className="card__body">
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
        <Field label={projectsText.fields.highlights}>
          <ProjectHighlightsInput values={draft.highlights} onChange={(v) => onField('highlights', v)} />
        </Field>
        <ProjectFormMediaSlot
          projectId={projectId}
          slot="cover"
          media={media}
          label={projectMediaLabels.cover}
          onStateChange={onMediaState}
          disabled={mediaDisabled}
          compact
          labelled
        />
        <p className="field__hint">{projectsText.fields.coverMediaHint}</p>
      </div>
    </section>
  );
}
