import type { StageContentRow } from '../../content/schema';
import type { StageContent } from '../../content/stages';
import { Field } from '../kit/field';
import type { RefOption } from './stage-content-row-view';
import { STAGE_REF_TABLES, type StageRefTable } from './story-helpers';
import { storyText } from './story-text';

type StageContentCreateViewProps = {
  open: boolean;
  stages: StageContent[];
  draft: StageContentRow;
  refOptions: RefOption[];
  errors: Record<string, string>;
  onDraftChange: (draft: StageContentRow) => void;
  onRefTableChange: (table: StageRefTable) => void;
  onSave: () => void;
  onCancel: () => void;
};

export function StageContentCreateView({
  open,
  stages,
  draft,
  refOptions,
  errors,
  onDraftChange,
  onRefTableChange,
  onSave,
  onCancel,
}: StageContentCreateViewProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog">
      <div className="w-full max-w-lg rounded-lg border border-zinc-700 bg-zinc-900 p-5">
        <h2 className="text-lg font-medium text-white">{storyText.stageContent.createTitle}</h2>
        <div className="mt-4 space-y-4">
          <Field label="Stage">
            <select
              value={draft.stage_id}
              onChange={(e) => onDraftChange({ ...draft, stage_id: e.target.value })}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
            >
              {stages.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title.en}
                </option>
              ))}
            </select>
          </Field>
          <Field label={storyText.stageContent.slot} error={errors.slot}>
            <input
              type="text"
              value={draft.slot}
              onChange={(e) => onDraftChange({ ...draft, slot: e.target.value })}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
            />
          </Field>
          <Field label={storyText.stageContent.refTable} error={errors.ref_table}>
            <select
              value={draft.ref_table}
              onChange={(e) => onRefTableChange(e.target.value as StageRefTable)}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
            >
              {STAGE_REF_TABLES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </Field>
          <Field label={storyText.stageContent.refRecord} error={errors.ref_id}>
            <select
              value={draft.ref_id}
              onChange={(e) => onDraftChange({ ...draft, ref_id: e.target.value })}
              className="w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm"
            >
              <option value="">{storyText.stageContent.pickRecord}</option>
              {refOptions.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onCancel} className="rounded border border-zinc-700 px-3 py-1.5 text-sm">
            {storyText.actions.cancel}
          </button>
          <button
            type="button"
            onClick={onSave}
            className="rounded bg-amber-500 px-3 py-1.5 text-sm font-medium text-zinc-950"
          >
            {storyText.actions.save}
          </button>
        </div>
      </div>
    </div>
  );
}