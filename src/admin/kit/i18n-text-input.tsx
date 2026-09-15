import type { I18nOptionalText } from '../../content/schema';
import { adminText } from '../admin-text';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-500 focus:border-amber-500 focus:outline-none';

type I18nTextInputProps = {
  value: I18nOptionalText;
  onChange: (value: I18nOptionalText) => void;
  enLabel?: string;
  viLabel?: string;
  required?: boolean;
  multiline?: boolean;
  enId?: string;
  viId?: string;
};

export function I18nTextInput({
  value,
  onChange,
  enLabel = adminText.kit.i18nEnglish,
  viLabel = adminText.kit.i18nVietnamese,
  required = false,
  multiline = false,
  enId,
  viId,
}: I18nTextInputProps) {
  const viMissing = !value.vi?.trim();
  const InputTag = multiline ? 'textarea' : 'input';

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div>
        <label htmlFor={enId} className="mb-1 block text-xs text-zinc-400">
          {enLabel}
          {required ? <span className="text-amber-400"> *</span> : null}
        </label>
        <InputTag
          id={enId}
          className={`${inputClass}${multiline ? ' min-h-20 resize-y' : ''}`}
          value={value.en}
          onChange={(e) => onChange({ ...value, en: e.target.value })}
          {...(multiline ? {} : { type: 'text' })}
        />
      </div>
      <div>
        <label htmlFor={viId} className="mb-1 flex items-center gap-2 text-xs text-zinc-400">
          <span>{viLabel}</span>
          {viMissing ? (
            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-amber-300">
              {adminText.kit.viMissing}
            </span>
          ) : null}
        </label>
        <InputTag
          id={viId}
          className={`${inputClass}${multiline ? ' min-h-20 resize-y' : ''}`}
          value={value.vi ?? ''}
          onChange={(e) => onChange({ ...value, vi: e.target.value || undefined })}
          {...(multiline ? {} : { type: 'text' })}
        />
      </div>
    </div>
  );
}