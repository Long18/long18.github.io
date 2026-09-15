import type { I18nOptionalText } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
import { storyText } from './story-text';

type SiteTextCreateViewProps = {
  open: boolean;
  keyValue: string;
  value: I18nOptionalText;
  keyError?: string;
  valueErrors: Record<string, string>;
  onKeyChange: (key: string) => void;
  onValueChange: (value: I18nOptionalText) => void;
  onSave: () => void;
  onCancel: () => void;
};

export function SiteTextCreateView({
  open,
  keyValue,
  value,
  keyError,
  valueErrors,
  onKeyChange,
  onValueChange,
  onSave,
  onCancel,
}: SiteTextCreateViewProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="site-text-create-title"
    >
      <div className="w-full max-w-lg rounded-lg border border-zinc-700 bg-zinc-900 p-5">
        <h2 id="site-text-create-title" className="text-lg font-medium text-white">
          {storyText.siteText.createTitle}
        </h2>
        <div className="mt-4 space-y-4">
          <Field
            label={storyText.siteText.key}
            required
            error={keyError}
            htmlFor="site-text-new-key"
          >
            <input
              id="site-text-new-key"
              type="text"
              value={keyValue}
              onChange={(e) => onKeyChange(e.target.value)}
              placeholder={storyText.siteText.keyPlaceholder}
              className="w-full rounded border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 font-mono"
            />
          </Field>
          <Field
            label={storyText.siteText.value}
            required
            error={valueErrors['value.en'] ?? valueErrors.value}
          >
            <I18nTextInput
              value={value}
              onChange={onValueChange}
              required
              enId="site-text-new-en"
              viId="site-text-new-vi"
            />
          </Field>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded border border-zinc-700 px-3 py-1.5 text-sm hover:bg-zinc-800"
          >
            {storyText.actions.cancel}
          </button>
          <button
            type="button"
            onClick={onSave}
            className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950 hover:bg-amber-400"
          >
            {storyText.actions.save}
          </button>
        </div>
      </div>
    </div>
  );
}