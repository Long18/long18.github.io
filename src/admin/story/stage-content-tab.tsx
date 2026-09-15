import { useCreate, useInvalidate, useList } from '@refinedev/core';
import { useCallback, useMemo, useState } from 'react';

import { stageContentRowSchema, type StageContentRow } from '../../content/schema';
import { STAGES } from '../../content/stages';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { zodErrorsByPath } from '../kit/zod-form-errors';
import { supabaseClient } from '../supabase-client';
import {
  deleteStageContentRow,
  saveStageContentRow,
  updateStageContentSorts,
} from './stage-content-api';
import { StageContentCreateView } from './stage-content-create-view';
import { StageContentPanelView } from './stage-content-panel-view';
import {
  decodeStageContentId,
  encodeStageContentId,
  groupStageContentRows,
  nextSortForStage,
  swapNeighborSort,
  type StageRefTable,
} from './story-helpers';
import { storyText } from './story-text';
import { useStageRefOptions } from './use-stage-ref-options';

export function StageContentTab() {
  const { query } = useList<StageContentRow>({
    resource: 'stage_content',
    pagination: { mode: 'off' },
  });
  const savedRows = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const rowsByStage = useMemo(() => groupStageContentRows(savedRows), [savedRows]);

  const refOptionsByTable = useStageRefOptions();

  const [draftRows, setDraftRows] = useState<Record<string, StageContentRow>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, Record<string, string>>>({});
  const [createOpen, setCreateOpen] = useState(false);
  const [createDraft, setCreateDraft] = useState<StageContentRow | null>(null);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const invalidate = useInvalidate();
  const { mutate: createRow } = useCreate();

  const refresh = useCallback(() => {
    void invalidate({ resource: 'stage_content', invalidates: ['list'] });
    setDraftRows({});
  }, [invalidate]);

  const savedById = useMemo(() => {
    const map = new Map<string, StageContentRow>();
    for (const row of savedRows) {
      map.set(encodeStageContentId(row), row);
    }
    return map;
  }, [savedRows]);

  const patchRow = (rowId: string, patch: Partial<StageContentRow>) => {
    const base = draftRows[rowId] ?? savedById.get(rowId);
    if (!base) return;
    setDraftRows((prev) => ({ ...prev, [rowId]: { ...base, ...patch } }));
  };

  const onSaveRow = async (rowId: string) => {
    const previous = savedById.get(rowId) ?? null;
    const next = draftRows[rowId] ?? previous;
    if (!next || !supabaseClient) return;
    const parsed = stageContentRowSchema.safeParse(next);
    if (!parsed.success) {
      setRowErrors((prev) => ({ ...prev, [rowId]: zodErrorsByPath(parsed.error) }));
      return;
    }
    setRowErrors((prev) => {
      const copy = { ...prev };
      delete copy[rowId];
      return copy;
    });
    await saveStageContentRow(supabaseClient, previous, parsed.data);
    refresh();
  };

  const onMove = async (stageId: string, rowId: string, direction: 'up' | 'down') => {
    const stageRows = (rowsByStage.get(stageId) ?? []).map((r) => draftRows[encodeStageContentId(r)] ?? r);
    const swapped = swapNeighborSort(stageRows, rowId, direction);
    if (!swapped || !supabaseClient) return;
    await updateStageContentSorts(supabaseClient, swapped);
    refresh();
  };

  return (
    <>
      <StageContentPanelView
        stages={STAGES}
        rowsByStage={rowsByStage}
        draftRows={draftRows}
        rowErrors={rowErrors}
        refOptionsByTable={refOptionsByTable}
        onFieldChange={(rowId, field, value) => patchRow(rowId, { [field]: value })}
        onRefTableChange={(rowId, table) => patchRow(rowId, { ref_table: table, ref_id: '' })}
        onMove={onMove}
        onSaveRow={(rowId) => void onSaveRow(rowId)}
        onDeleteRow={setPendingDeleteId}
        onAdd={(stageId) => {
          setCreateDraft({
            stage_id: stageId,
            slot: '',
            ref_table: 'project',
            ref_id: '',
            sort: nextSortForStage(savedRows, stageId),
          });
          setCreateErrors({});
          setCreateOpen(true);
        }}
      />
      {createDraft ? (
        <StageContentCreateView
          open={createOpen}
          stages={STAGES}
          draft={createDraft}
          refOptions={refOptionsByTable[createDraft.ref_table] ?? []}
          errors={createErrors}
          onDraftChange={setCreateDraft}
          onRefTableChange={(table: StageRefTable) =>
            setCreateDraft((d) => (d ? { ...d, ref_table: table, ref_id: '' } : d))
          }
          onSave={() => {
            if (!createDraft) return;
            const parsed = stageContentRowSchema.safeParse(createDraft);
            if (!parsed.success) {
              setCreateErrors(zodErrorsByPath(parsed.error));
              return;
            }
            createRow(
              { resource: 'stage_content', values: parsed.data },
              { onSuccess: () => {
                setCreateOpen(false);
                setCreateDraft(null);
                refresh();
              }},
            );
          }}
          onCancel={() => {
            setCreateOpen(false);
            setCreateDraft(null);
          }}
        />
      ) : null}
      <ConfirmDialog
        open={pendingDeleteId !== null}
        title={storyText.stageContent.deleteTitle}
        message={storyText.stageContent.deleteMessage}
        confirmLabel={storyText.stageContent.deleteRow}
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={() => {
          if (!pendingDeleteId || !supabaseClient) return;
          const key = decodeStageContentId(pendingDeleteId);
          if (!key) return;
          void deleteStageContentRow(supabaseClient, key).then(() => {
            setPendingDeleteId(null);
            refresh();
          });
        }}
      />
    </>
  );
}