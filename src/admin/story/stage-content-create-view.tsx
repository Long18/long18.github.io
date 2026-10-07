import type { StageContentRow } from '../../content/schema';
import type { StageContent } from '../../content/stages';
import type { RefOption } from './stage-content-row-view';
import { StoryModal } from './story-modal';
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
  const t = storyText.stageContent;

  return (
    <StoryModal titleId="stage-content-create-title" title={t.createTitle}>
      <div className="field">
        <label className="field__label" htmlFor="stage-new-stage">
          {t.stage}
        </label>
        <select
          id="stage-new-stage"
          className="select"
          value={draft.stage_id}
          onChange={(e) => onDraftChange({ ...draft, stage_id: e.target.value })}
        >
          {stages.map((s) => (
            <option key={s.id} value={s.id}>
              {s.title.en}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="stage-new-slot">
          {t.slot}
        </label>
        <input
          id="stage-new-slot"
          className="input"
          type="text"
          value={draft.slot}
          onChange={(e) => onDraftChange({ ...draft, slot: e.target.value })}
        />
        {errors.slot ? <span className="field__error">{errors.slot}</span> : null}
      </div>
      <div className="field">
        <label className="field__label" htmlFor="stage-new-table">
          {t.refTable}
        </label>
        <select
          id="stage-new-table"
          className="select"
          value={draft.ref_table}
          onChange={(e) => onRefTableChange(e.target.value as StageRefTable)}
        >
          {STAGE_REF_TABLES.map((table) => (
            <option key={table} value={table}>
              {table}
            </option>
          ))}
        </select>
        {errors.ref_table ? <span className="field__error">{errors.ref_table}</span> : null}
      </div>
      <div className="field">
        <label className="field__label" htmlFor="stage-new-record">
          {t.refRecord}
        </label>
        <select
          id="stage-new-record"
          className="select"
          value={draft.ref_id}
          onChange={(e) => onDraftChange({ ...draft, ref_id: e.target.value })}
        >
          <option value="">{t.pickRecord}</option>
          {refOptions.map((opt) => (
            <option key={opt.id} value={opt.id}>
              {opt.label}
            </option>
          ))}
        </select>
        {errors.ref_id ? <span className="field__error">{errors.ref_id}</span> : null}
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
