import type { SiteTextRow } from '../../content/schema';
import type { I18nOptionalText } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
import { storyText } from './story-text';

type SiteTextDetailViewProps = {
  draft: SiteTextRow | null;
  errors: Record<string, string>;
  loading: boolean;
  onValueChange: (value: I18nOptionalText) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete: () => void;
};

export function SiteTextDetailView({
  draft,
  errors,
  loading,
  onValueChange,
  onSave,
  onDiscard,
  onDelete,
}: SiteTextDetailViewProps) {
  if (!draft) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Field label={storyText.siteText.key}>
        <p className="text-sm text-zinc-300 font-mono">{draft.key}</p>
      </Field>
      <Field label={storyText.siteText.value} required error={errors['value.en'] ?? errors.value}>
        <I18nTextInput
          value={draft.value}
          onChange={onValueChange}
          required
          enId="site-text-value-en"
          viId="site-text-value-vi"
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={onSave}
          className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-400 disabled:opacity-50"
        >
          {storyText.actions.save}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onDiscard}
          className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800"
        >
          {storyText.actions.discard}
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={onDelete}
          className="rounded border border-red-800 px-3 py-1.5 text-sm text-red-300 hover:bg-red-950/40"
        >
          {storyText.siteText.deleteKey}
        </button>
      </div>
    </div>
  );
}