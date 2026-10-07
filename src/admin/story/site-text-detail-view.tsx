import type { SiteTextRow } from '../../content/schema';
import type { I18nOptionalText } from '../../content/schema';
import { AccentPreview } from './accent-preview';
import { accentMarkCount } from './story-helpers';
import { storyText } from './story-text';

type SiteTextDetailViewProps = {
  draft: SiteTextRow | null;
  errors: Record<string, string>;
  loading: boolean;
  onValueChange: (value: I18nOptionalText) => void;
  onSave: () => void;
  onDiscard: () => void;
};

export function SiteTextDetailView({
  draft,
  errors,
  loading,
  onValueChange,
  onSave,
  onDiscard,
}: SiteTextDetailViewProps) {
  if (!draft) {
    return null;
  }
  const t = storyText.siteText;
  const accentError =
    errors['value.en'] ??
    errors['value.vi'] ??
    errors.value ??
    (accentMarkCount(draft.value.en) > 1 || accentMarkCount(draft.value.vi ?? '') > 1
      ? t.accentError
      : undefined);

  const viLine = draft.value.vi?.trim() || draft.value.en;

  return (
    <>
      <div className="field">
        <span className="field__label">{t.value}</span>
        <div className="bi">
          <div className="bi__side" data-lang="EN">
            <textarea
              id="site-text-value-en"
              className="textarea"
              required
              aria-invalid={accentMarkCount(draft.value.en) > 1}
              aria-label={t.valueEn}
              value={draft.value.en}
              onChange={(e) => onValueChange({ ...draft.value, en: e.target.value })}
            />
          </div>
          <div className="bi__side" data-lang="VI">
            <textarea
              id="site-text-value-vi"
              className="textarea"
              aria-invalid={accentMarkCount(draft.value.vi ?? '') > 1}
              aria-label={t.valueVi}
              value={draft.value.vi ?? ''}
              onChange={(e) => onValueChange({ ...draft.value, vi: e.target.value || undefined })}
            />
          </div>
        </div>
        <span className="field__hint">{t.valueHint}</span>
        {accentError ? <span className="field__error">{accentError}</span> : null}
      </div>
      <div className="field">
        <span className="field__label">{t.howItReads}</span>
        <div className="accent-readout">
          <AccentPreview text={draft.value.en} />
          <AccentPreview text={viLine} />
        </div>
      </div>
      <div className="adm-actions">
        <button
          className="btn btn--primary"
          type="button"
          disabled={loading || accentMarkCount(draft.value.en) > 1 || accentMarkCount(draft.value.vi ?? '') > 1}
          onClick={onSave}
        >
          {storyText.actions.save}
        </button>
        <button className="btn" type="button" disabled={loading} onClick={onDiscard}>
          {storyText.actions.discard}
        </button>
      </div>
    </>
  );
}