import type { I18nOptionalText } from '../../content/schema';
import { adminText } from '../admin-text';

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

/** Port `bi`: English and Vietnamese side by side. Drop-in for the kit I18nTextInput. */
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
  const cls = multiline ? 'textarea' : 'input';

  return (
    <div className="bi">
      <div className="bi__side" data-lang="EN">
        <label htmlFor={enId} className="field__hint">
          {enLabel}
          {required ? ' *' : null}
        </label>
        <InputTag
          id={enId}
          className={cls}
          value={value.en}
          onChange={(e) => onChange({ ...value, en: e.target.value })}
          {...(multiline ? {} : { type: 'text' })}
        />
      </div>
      <div className="bi__side" data-lang="VI">
        <label htmlFor={viId} className="field__hint">
          {viLabel}
          {viMissing ? <span className="badge badge--vi">{adminText.kit.viMissing}</span> : null}
        </label>
        <InputTag
          id={viId}
          className={cls}
          value={value.vi ?? ''}
          onChange={(e) => onChange({ ...value, vi: e.target.value || undefined })}
          {...(multiline ? {} : { type: 'text' })}
        />
      </div>
    </div>
  );
}
