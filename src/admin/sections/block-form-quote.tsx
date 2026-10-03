import type { ProjectBlockRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
import { projectsText } from '../projects/projects-text';
import { isOneSentence } from './block-limits';

type BlockFormQuoteProps = {
  block: ProjectBlockRow;
  onChange: (block: ProjectBlockRow) => void;
};

export function BlockFormQuote({ block, onChange }: BlockFormQuoteProps) {
  const en = block.body?.en ?? '';
  const sentenceError =
    en.trim() && !isOneSentence(en) ? projectsText.sections.blockErrors.quoteSentence : null;

  return (
    <div className="space-y-3">
      <Field
        label={projectsText.sections.blockFields.quoteBody}
        error={sentenceError ?? undefined}
      >
        <I18nTextInput
          value={block.body ?? { en: '', vi: '' }}
          onChange={(body) => onChange({ ...block, body })}
          multiline
        />
      </Field>
      <Field label={projectsText.sections.blockFields.quoteAttribution}>
        <I18nTextInput
          value={block.heading ?? { en: '', vi: '' }}
          onChange={(heading) => onChange({ ...block, heading })}
        />
      </Field>
    </div>
  );
}