import { useCreate, useList, useOne, useUpdate } from '@refinedev/core';
import { useState } from 'react';

import type { GameSettingRow, XpRuleRow } from '../../content/schema';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { RecordDialog } from '../kit/record-dialog';
import { nextRuleSort, sortPatches, swapRuleSort } from './game-design-logic';
import { gameDesignText } from './game-design-text';
import { XpRuleCreateView } from './xp-rule-create-view';
import { XpRuleForm } from './xp-rule-form';
import { SkeletonForm } from '../kit/skeleton-form';
import { XpRulesList } from './xp-rules-list';
import { XpRulesToolbar } from './xp-rules-toolbar';

const RULE_META = { idColumnName: 'key' as const };

export function XpRulesTab() {
  const rules = useList<XpRuleRow>({ resource: 'xp_rule', pagination: { mode: 'off' }, meta: RULE_META });
  const setting = useOne<GameSettingRow>({ resource: 'game_setting', id: 'default' });
  const { mutateAsync: update } = useUpdate();
  const { mutateAsync: createOne } = useCreate();
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [saveNote, setSaveNote] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const t = gameDesignText;

  if (rules.query.isLoading || setting.query.isLoading) {
    return <SkeletonForm label={t.loading} fields={3} />;
  }
  if (rules.query.isError || setting.query.isError) {
    return (
      <p className="muted" role="alert">
        {t.loadError}
      </p>
    );
  }

  const rows = [...(rules.result.data ?? [])].sort((a, b) => a.sort - b.sort);
  const selected = rows.find((row) => row.key === selectedKey) ?? null;

  const refetch = () => void rules.query.refetch();

  const onSaveRules = async (dailyCap: number) => {
    setBusy(true);
    try {
      await update({ resource: 'game_setting', id: 'default', values: { daily_xp_cap: dailyCap } });
      setSaveNote(t.rulesSaved);
    } finally {
      setBusy(false);
    }
  };

  const onDragTo = async (ids: string[]) => {
    const patches = sortPatches(rows, ids);
    if (!patches.length) return;
    await Promise.all(
      patches.map((patch) =>
        update({ resource: 'xp_rule', id: patch.key, values: { sort: patch.sort }, meta: RULE_META }),
      ),
    );
    refetch();
  };

  const onMoveRow = async (id: string, delta: -1 | 1) => {
    const index = rows.findIndex((row) => row.key === id);
    const patches = swapRuleSort(rows, index, delta);
    if (!patches.length) return;
    await Promise.all(
      patches.map((patch) =>
        update({ resource: 'xp_rule', id: patch.key, values: { sort: patch.sort }, meta: RULE_META }),
      ),
    );
    refetch();
  };

  const onCreate = async (row: XpRuleRow) => {
    setBusy(true);
    try {
      await createOne({ resource: 'xp_rule', values: row, meta: RULE_META });
      setCreateOpen(false);
      refetch();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <XpRulesToolbar
        setting={setting.query.data?.data}
        saving={busy}
        onNewRule={() => setCreateOpen(true)}
        onSaveRules={(cap) => void onSaveRules(cap)}
      />
      {saveNote ? (
        <p className="note" role="status">
          {saveNote}
        </p>
      ) : null}
      <ListDetailLayout
        list={
          <XpRulesList
            rows={rows}
            selectedId={selectedKey}
            onSelect={setSelectedKey}
            dragReorder={{
              onMoveRow: (id, delta) => void onMoveRow(id, delta),
              onDragTo: (ids) => void onDragTo(ids),
            }}
          />
        }
        detail={selected ? <XpRuleForm key={selected.key} row={selected} /> : null}
        detailTitle={selected ? selected.label.en || t.ruleDetailTitle : undefined}
        onCloseDetail={() => setSelectedKey(null)}
      />
      <RecordDialog open={createOpen} title={t.newRuleTitle} onClose={() => setCreateOpen(false)}>
        <XpRuleCreateView sort={nextRuleSort(rows)} busy={busy} onSave={(row) => void onCreate(row)} />
      </RecordDialog>
    </>
  );
}