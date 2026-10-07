import { useCreate, useInvalidate, useList } from '@refinedev/core';
import { useCallback, useMemo, useState } from 'react';

import { stageContentRowSchema, type StageContentRow } from '../../content/schema';
import { STAGES } from '../../content/stages';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { supabaseClient } from '../supabase-client';
import { deleteStageContentRow } from './stage-content-api';
import { StageContentPanelView } from './stage-content-panel-view';
import {
  decodeStageContentId,
  groupStageContentRows,
  nextSortForStage,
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

  const { refOptionsByTable, preview } = useStageRefOptions();

  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  const invalidate = useInvalidate();
  const { mutate: createRow } = useCreate();

  const refresh = useCallback(() => {
    void invalidate({ resource: 'stage_content', invalidates: ['list'] });
  }, [invalidate]);

  const onAdd = (stageId: string, ref: { table: StageRefTable; id: string }) => {
    const duplicate = savedRows.some(
      (r) => r.stage_id === stageId && r.ref_table === ref.table && r.ref_id === ref.id,
    );
    if (duplicate) return;
    const draft: StageContentRow = {
      stage_id: stageId,
      slot: 'entries',
      ref_table: ref.table,
      ref_id: ref.id,
      sort: nextSortForStage(savedRows, stageId),
    };
    const parsed = stageContentRowSchema.safeParse(draft);
    if (!parsed.success) return;
    createRow({ resource: 'stage_content', values: parsed.data }, { onSuccess: refresh });
  };

  return (
    <>
      <StageContentPanelView
        stages={STAGES}
        rowsByStage={rowsByStage}
        refOptionsByTable={refOptionsByTable}
        preview={preview}
        onDeleteRow={setPendingDeleteId}
        onAdd={onAdd}
      />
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