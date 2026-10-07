import type { I18nOptionalText } from '../../content/schema';
import { adminText } from '../admin-text';
import { StoryModal } from './story-modal';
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
  const t = storyText.siteText;
  const valueError = valueErrors['value.en'] ?? valueErrors.value;

  return (
    <StoryModal titleId="site-text-create-title" title={t.createTitle}>
      <div className="field">
        <label className="field__label" htmlFor="site-text-new-key">
          {t.key}
        </label>
        <input
          id="site-text-new-key"
          className="input"
          type="text"
          value={keyValue}
          onChange={(e) => onKeyChange(e.target.value)}
          placeholder={t.keyPlaceholder}
        />
        {keyError ? <span className="field__error">{keyError}</span> : null}
      </div>
      <div className="field">
        <span className="field__label">{t.value}</span>
        <div className="bi">
          <div className="bi__side" data-lang="EN">
            <textarea
              id="site-text-new-en"
              className="textarea"
              required
              aria-label={adminText.kit.i18nEnglish}
              value={value.en}
              onChange={(e) => onValueChange({ ...value, en: e.target.value })}
            />
          </div>
          <div className="bi__side" data-lang="VI">
            <textarea
              id="site-text-new-vi"
              className="textarea"
              aria-label={adminText.kit.i18nVietnamese}
              value={value.vi ?? ''}
              onChange={(e) => onValueChange({ ...value, vi: e.target.value || undefined })}
            />
          </div>
        </div>
        {valueError ? <span className="field__error">{valueError}</span> : null}
      </div>
      <div className="adm-actions">
        <button className="btn btn--primary" type="button" onClick={onSave}>
          {storyText.actions.save}
        </button>
        <button className="btn" type="button" onClick={onCancel}>
          {storyText.actions.cancel}
        </button>
      </div>
    </StoryModal>
  );
}
