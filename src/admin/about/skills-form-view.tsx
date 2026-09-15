import type { SkillGroup, SkillRow } from '../../content/schema';
import { Field } from '../kit/field';

import { RecordFormToolbar } from '../kit/record-dialog';
import { SKILL_GROUPS } from './skill-group-filter';
import { aboutText } from './about-text';

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

type SkillsFormViewProps = {
  draft: SkillRow;
  errors: Record<string, string>;
  busy?: boolean;
  showDelete?: boolean;
  onField: (path: string, value: unknown) => void;
  onSave: () => void;
  onDiscard: () => void;
  onDelete?: () => void;
};

export function SkillsFormView({
  draft,
  errors,
  busy,
  showDelete,
  onField,
  onSave,
  onDiscard,
  onDelete,
}: SkillsFormViewProps) {
  return (
    <div className="space-y-4">
      <Field label={aboutText.name} required error={errors.name}>
        <input
          className={inputClass}
          value={draft.name}
          onChange={(e) => onField('name', e.target.value)}
        />
      </Field>
      <Field label={aboutText.group} required error={errors.group}>
        <select
          className={inputClass}
          value={draft.group}
          onChange={(e) => onField('group', e.target.value as SkillGroup)}
        >
          {SKILL_GROUPS.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>
      </Field>
      <Field label={aboutText.icon} error={errors.icon}>
        <input
          className={inputClass}
          value={draft.icon ?? ''}
          onChange={(e) => onField('icon', e.target.value || null)}
        />
      </Field>
      <Field label={aboutText.mark} error={errors.mark}>
        <input
          className={inputClass}
          maxLength={3}
          value={draft.mark ?? ''}
          onChange={(e) => onField('mark', e.target.value || null)}
        />
      </Field>
      <Field label={aboutText.iconPath} error={errors.icon_path}>
        <input
          className={inputClass}
          value={draft.icon_path ?? ''}
          onChange={(e) => onField('icon_path', e.target.value || null)}
        />
      </Field>
      <Field label={aboutText.featured}>
        <label className="flex items-center gap-2 text-sm text-zinc-300">
          <input
            type="checkbox"
            checked={draft.featured}
            onChange={(e) => onField('featured', e.target.checked)}
          />
          {aboutText.featured}
        </label>
      </Field>
      <Field label={aboutText.sort} required error={errors.sort}>
        <input
          type="number"
          className={inputClass}
          value={draft.sort}
          onChange={(e) => onField('sort', Number.parseInt(e.target.value, 10) || 0)}
        />
      </Field>
      <RecordFormToolbar
        onSave={onSave}
        onDiscard={onDiscard}
        onDelete={showDelete ? onDelete : undefined}
        busy={busy}
      />
    </div>
  );
}