import type { CategoryRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';

import { projectsText } from './projects-text';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none';

export type CategoryFormViewProps = {
  draft: CategoryRow;
  errors: Record<string, string>;
  saving: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete: () => void;
};

export function CategoryFormView({
  draft,
  errors,
  saving,
  onField,
  onSave,
  onDiscard,
  onDelete,
}: CategoryFormViewProps) {
  return (
    <form
      className="space-y-4"
      onSubmit={(e) => {
        e.preventDefault();
        onSave();
      }}
    >
      <Field label={projectsText.fields.slug} required error={errors.slug}>
        <input
          className={inputClass}
          value={draft.slug}
          onChange={(e) => onField('slug', e.target.value)}
        />
      </Field>
      <Field label={projectsText.fields.label} required error={errors['label.en']}>
        <I18nTextInput
          value={draft.label}
          onChange={(v) => onField('label', v)}
          required
          enId="category-label-en"
          viId="category-label-vi"
        />
      </Field>
      <Field label={projectsText.fields.sort} error={errors.sort}>
        <input
          type="number"
          className={inputClass}
          value={draft.sort}
          onChange={(e) => onField('sort', Number(e.target.value))}
        />
      </Field>
      <label className="flex items-center gap-2 text-sm text-zinc-200">
        <input
          type="checkbox"
          checked={draft.published}
          onChange={(e) => onField('published', e.target.checked)}
        />
        {projectsText.fields.published}
      </label>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950 disabled:opacity-50"
        >
          {projectsText.save}
        </button>
        <button type="button" onClick={onDiscard} className="rounded border border-zinc-700 px-3 py-1.5 text-sm">
          {projectsText.discard}
        </button>
        <button type="button" onClick={onDelete} className="rounded border border-red-800 px-3 py-1.5 text-sm text-red-300">
          {projectsText.delete}
        </button>
      </div>
    </form>
  );
}