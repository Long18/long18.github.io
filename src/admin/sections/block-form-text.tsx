import type { ProjectBlockRow } from '../../content/schema';
import { Field } from '../projects/project-form-field';
import { I18nTextInput } from '../projects/project-form-i18n-input';
import { projectsText } from '../projects/projects-text';
import { markdownHasRawHtml } from './block-limits';

type BlockFormTextProps = {
  block: ProjectBlockRow;
  onChange: (block: ProjectBlockRow) => void;
};

export function BlockFormText({ block, onChange }: BlockFormTextProps) {
  const htmlError =
    markdownHasRawHtml(block.body?.en ?? '') || markdownHasRawHtml(block.body?.vi ?? '')
      ? projectsText.sections.blockErrors.textHtml
      : null;

  return (
    <div>
      <Field label={projectsText.sections.blockFields.textHeading}>
        <I18nTextInput
          value={block.heading ?? { en: '', vi: '' }}
          onChange={(heading) => onChange({ ...block, heading })}
        />
      </Field>
      <Field label={projectsText.sections.blockFields.textBody} error={htmlError ?? undefined}>
        <I18nTextInput
          value={block.body ?? { en: '', vi: '' }}
          onChange={(body) => onChange({ ...block, body })}
          multiline
        />
      </Field>
      <div className="field">
        <span className="field__hint">{projectsText.sections.blockFields.textPreview}</span>
        <pre className="note" style={{ maxHeight: 'var(--size-admin-note)', overflow: 'auto', whiteSpace: 'pre-wrap' }}>
          {block.body?.en || projectsText.sections.emptyPreview}
        </pre>
      </div>
    </div>
  );
}
