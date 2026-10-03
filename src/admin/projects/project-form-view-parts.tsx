import type { ProjectRow } from '../../content/schema';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';

import { projectsText } from './projects-text';

export const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100 focus:border-amber-500 focus:outline-none';

export function I18nOptionalField({
  label,
  value,
  onChange,
  error,
  multiline,
  enId,
  viId,
}: {
  label: string;
  value: ProjectRow['role'];
  onChange: (v: ProjectRow['role']) => void;
  error?: string;
  multiline?: boolean;
  enId: string;
  viId: string;
}) {
  return (
    <Field label={label} error={error}>
      <I18nTextInput value={value} onChange={onChange} multiline={multiline} enId={enId} viId={viId} />
    </Field>
  );
}

export function LinksFields({
  draft,
  onField,
}: {
  draft: ProjectRow;
  onField: (path: string, value: unknown) => void;
}) {
  const setLink = (key: keyof ProjectRow['links'], raw: string) => {
    onField('links', { ...draft.links, [key]: raw.trim() ? raw.trim() : null });
  };
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {(
        [
          ['linksStore', 'store'],
          ['linksSite', 'site'],
          ['linksSource', 'source'],
          ['linksVideo', 'video'],
        ] as const
      ).map(([labelKey, linkKey]) => (
        <Field key={linkKey} label={projectsText.fields[labelKey]}>
          <input
            className={inputClass}
            value={draft.links[linkKey] ?? ''}
            onChange={(e) => setLink(linkKey, e.target.value)}
          />
        </Field>
      ))}
    </div>
  );
}

export function ToggleField({
  label,
  checked,
  disabled,
  title,
  onChange,
}: {
  label: string;
  checked: boolean;
  disabled?: boolean;
  title?: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex items-center gap-2 text-sm text-zinc-200">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        title={title}
        onChange={(e) => onChange(e.target.checked)}
      />
      {label}
    </label>
  );
}

export function FormActions({
  saving,
  onDiscard,
  onDelete,
}: {
  saving: boolean;
  onDiscard: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap gap-2 pt-2">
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
  );
}