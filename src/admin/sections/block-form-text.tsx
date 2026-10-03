import type { ProjectBlockRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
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
    <div className="space-y-3">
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
      <div>
        <p className="mb-1 text-xs text-zinc-400">{projectsText.sections.blockFields.textPreview}</p>
        <pre className="max-h-32 overflow-auto rounded border border-zinc-800 bg-zinc-950/80 p-2 text-xs text-zinc-300 whitespace-pre-wrap">
          {block.body?.en || projectsText.sections.emptyPreview}
        </pre>
      </div>
    </div>
  );
}