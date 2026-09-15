import type { StageContent } from '../../content/stages';
import type { StageContentRow } from '../../content/schema';
import type { RefOption } from './stage-content-row-view';
import { StageContentRowView } from './stage-content-row-view';
import { encodeStageContentId } from './story-helpers';
import { storyText } from './story-text';

type StageContentPanelViewProps = {
  stages: StageContent[];
  rowsByStage: Map<string, StageContentRow[]>;
  draftRows: Record<string, StageContentRow>;
  rowErrors: Record<string, Record<string, string>>;
  refOptionsByTable: Record<string, RefOption[]>;
  onFieldChange: (rowId: string, field: keyof StageContentRow, value: string | number) => void;
  onRefTableChange: (rowId: string, table: string) => void;
  onMove: (stageId: string, rowId: string, direction: 'up' | 'down') => void;
  onSaveRow: (rowId: string) => void;
  onDeleteRow: (rowId: string) => void;
  onAdd: (stageId: string) => void;
};

export function StageContentPanelView({
  stages,
  rowsByStage,
  draftRows,
  rowErrors,
  refOptionsByTable,
  onFieldChange,
  onRefTableChange,
  onMove,
  onSaveRow,
  onDeleteRow,
  onAdd,
}: StageContentPanelViewProps) {
  return (
    <div className="space-y-8">
      {stages.map((stage) => {
        const saved = rowsByStage.get(stage.id) ?? [];
        const merged = saved.map((r) => draftRows[encodeStageContentId(r)] ?? r);
        return (
          <section key={stage.id} className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-medium text-zinc-100">{stage.title.en}</h2>
              <button
                type="button"
                onClick={() => onAdd(stage.id)}
                className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
              >
                {storyText.stageContent.addRow}
              </button>
            </div>
            {merged.length === 0 ? (
              <p className="text-sm text-zinc-500">{storyText.stageContent.emptyStage}</p>
            ) : (
              <div className="space-y-2">
                {merged.map((row, index) => {
                  const rowId = encodeStageContentId(row);
                  const options = refOptionsByTable[row.ref_table] ?? [];
                  return (
                    <StageContentRowView
                      key={rowId}
                      row={row}
                      rowId={rowId}
                      refOptions={options}
                      errors={rowErrors[rowId] ?? {}}
                      onFieldChange={(field, value) => onFieldChange(rowId, field, value)}
                      onRefTableChange={(table) => onRefTableChange(rowId, table)}
                      onMove={(d) => onMove(stage.id, rowId, d)}
                      onSave={() => onSaveRow(rowId)}
                      onDelete={() => onDeleteRow(rowId)}
                      canMoveUp={index > 0}
                      canMoveDown={index < merged.length - 1}
                    />
                  );
                })}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}