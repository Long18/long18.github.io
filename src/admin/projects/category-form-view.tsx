import type { CategoryRow } from '../../content/schema';
import { adminText } from '../admin-text';

import { projectsText } from './projects-text';

export type CategoryFormViewProps = {
  draft: CategoryRow;
  errors: Record<string, string>;
  saving: boolean;
  publishedProjectCount: number;
  totalProjectCount: number;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete: () => void;
};

export function CategoryFormView({
  draft,
  errors,
  saving,
  publishedProjectCount,
  totalProjectCount,
  onField,
  onSave,
  onDiscard,
  onDelete,
}: CategoryFormViewProps) {
  const deleteBlocked = totalProjectCount > 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <div className="field">
        <span className="field__label">{projectsText.fields.label}</span>
        <div className="bi">
          <div className="bi__side" data-lang="EN">
            <input
              className="input"
              id="category-label-en"
              required
              aria-label={`${projectsText.fields.label}, ${adminText.kit.i18nEnglish}`}
              value={draft.label.en}
              onChange={(e) => onField('label', { ...draft.label, en: e.target.value })}
            />
          </div>
          <div className="bi__side" data-lang="VI">
            <input
              className="input"
              id="category-label-vi"
              aria-label={`${projectsText.fields.label}, ${adminText.kit.i18nVietnamese}`}
              value={draft.label.vi ?? ''}
              onChange={(e) => onField('label', { ...draft.label, vi: e.target.value || undefined })}
            />
          </div>
        </div>
        <span className="field__hint">{projectsText.categoryLabelHint}</span>
        {errors['label.en'] ? <span className="field__hint" role="alert">{errors['label.en']}</span> : null}
      </div>
      <div className="field">
        <label htmlFor="category-slug">{projectsText.fields.slug}</label>
        <input
          className="input"
          id="category-slug"
          value={draft.slug}
          onChange={(e) => onField('slug', e.target.value)}
        />
        <span className="field__hint">{projectsText.categorySlugHint}</span>
        {errors.slug ? <span className="field__hint" role="alert">{errors.slug}</span> : null}
      </div>
      <label className="switch" style={{ marginBottom: 'var(--space-4)' }}>
        <input
          type="checkbox"
          checked={draft.published}
          onChange={(e) => onField('published', e.target.checked)}
        />{' '}
        {projectsText.fields.published}
      </label>
      <p className="note">{projectsText.categoryProjectsNote(publishedProjectCount)}</p>
      <div className="adm-actions" style={{ marginTop: 'var(--space-4)' }}>
        <button className="btn btn--primary" type="submit" disabled={saving}>
          {projectsText.save}
        </button>
        <button className="btn" type="button" onClick={onDiscard}>
          {projectsText.discard}
        </button>
        <button
          className="btn"
          type="button"
          onClick={onDelete}
          disabled={deleteBlocked}
          title={deleteBlocked ? projectsText.categoryDeleteBlocked : undefined}
        >
          {projectsText.delete}
        </button>
      </div>
    </form>
  );
}