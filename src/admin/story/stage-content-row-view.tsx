import type { StageContentRow } from '../../content/schema';
import type { StageRefTable } from './story-helpers';
import { STAGE_REF_TABLES } from './story-helpers';
import { Field } from '../kit/field';
import { storyText } from './story-text';

export type RefOption = { id: string; label: string };

type StageContentRowViewProps = {
  row: StageContentRow;
  rowId: string;
  refOptions: RefOption[];
  errors: Record<string, string>;
  onFieldChange: (field: keyof StageContentRow, value: string | number) => void;
  onRefTableChange: (table: StageRefTable) => void;
  onMove: (direction: 'up' | 'down') => void;
  onSave: () => void;
  onDelete: () => void;
  canMoveUp: boolean;
  canMoveDown: boolean;
};

export function StageContentRowView({
  row,
  refOptions,
  errors,
  onFieldChange,
  onRefTableChange,
  onMove,
  onSave,
  onDelete,
  canMoveUp,
  canMoveDown,
}: StageContentRowViewProps) {
  return (
    <div className="grid gap-3 rounded border border-zinc-800/80 bg-zinc-950/40 p-3 sm:grid-cols-2 lg:grid-cols-4">
      <Field label={storyText.stageContent.slot} error={errors.slot} htmlFor={`slot-${row.sort}`}>
        <input
          id={`slot-${row.sort}`}
          type="text"
          value={row.slot}
          onChange={(e) => onFieldChange('slot', e.target.value)}
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100"
        />
      </Field>
      <Field label={storyText.stageContent.refTable} error={errors.ref_table}>
        <select
          value={row.ref_table}
          onChange={(e) => onRefTableChange(e.target.value as StageRefTable)}
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100"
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
          value={row.ref_id}
          onChange={(e) => onFieldChange('ref_id', e.target.value)}
          className="w-full rounded border border-zinc-700 bg-zinc-900 px-2 py-1.5 text-sm text-zinc-100"
        >
          <option value="">{storyText.stageContent.pickRecord}</option>
          {refOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
      </Field>
      <MotionControls
        canMoveUp={canMoveUp}
        canMoveDown={canMoveDown}
        onMove={onMove}
        onSave={onSave}
        onDelete={onDelete}
      />
    </div>
  );
}

function MotionControls({
  canMoveUp,
  canMoveDown,
  onMove,
  onSave,
  onDelete,
}: {
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (d: 'up' | 'down') => void;
  onSave: () => void;
  onDelete: () => void;
}) {
  return (
    <div className="flex flex-wrap items-end gap-2 sm:col-span-2 lg:col-span-1">
      <button
        type="button"
        disabled={!canMoveUp}
        onClick={() => onMove('up')}
        className="rounded border border-zinc-700 px-2 py-1 text-sm disabled:opacity-40"
        aria-label="Move up"
      >
        {storyText.stageContent.moveUp}
      </button>
      <button
        type="button"
        disabled={!canMoveDown}
        onClick={() => onMove('down')}
        className="rounded border border-zinc-700 px-2 py-1 text-sm disabled:opacity-40"
        aria-label="Move down"
      >
        {storyText.stageContent.moveDown}
      </button>
      <button
        type="button"
        onClick={onSave}
        className="rounded bg-amber-500/90 px-2 py-1 text-sm font-medium text-zinc-950"
      >
        {storyText.actions.save}
      </button>
      <button
        type="button"
        onClick={onDelete}
        className="rounded border border-red-800 px-2 py-1 text-sm text-red-300"
      >
        {storyText.stageContent.deleteRow}
      </button>
    </div>
  );
}