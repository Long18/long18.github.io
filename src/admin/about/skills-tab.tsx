import { useCreate, useDelete, useList, useUpdate } from '@refinedev/core';
import { useMemo, useState } from 'react';

import { skillRowSchema, type SkillRow } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { PanelToolbar } from '../projects/panel-toolbar';
import { useZodForm } from '../kit/use-zod-form';
import { setValueAtPath, zodErrorsByPath } from '../kit/zod-form-errors';

import { RecordDialog } from '../kit/record-dialog';
import { adjacentSortSwap, nextSortValue, sortOrderPatches } from './about-sort';
import { filterSkillsByGroup, type SkillGroupFilter } from './skill-group-filter';
import { aboutText } from './about-text';
import { SkeletonForm } from '../kit/skeleton-form';
import { SkillsFormView } from './skills-form-view';
import { SkillsListView } from './skills-list-view';

function emptySkill(sort: number): SkillRow {
  return {
    id: crypto.randomUUID(),
    name: '',
    group: 'language',
    icon: null,
    icon_path: null,
    mark: null,
    featured: false,
    sort,
  };
}

export function SkillsTab() {
  const { query } = useList<SkillRow>({ resource: 'skill' });
  const { mutateAsync: createOne } = useCreate();
  const { mutateAsync: removeOne } = useDelete();
  const { mutateAsync: updateOne } = useUpdate();

  const rows = useMemo(() => query.data?.data ?? [], [query.data?.data]);
  const [groupFilter, setGroupFilter] = useState<SkillGroupFilter>('all');
  const filtered = useMemo(
    () => filterSkillsByGroup(rows, groupFilter),
    [rows, groupFilter],
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDraft, setCreateDraft] = useState<SkillRow | null>(null);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useZodForm({
    resource: 'skill',
    id: selectedId ?? undefined,
    schema: skillRowSchema,
    action: 'edit',
  });

  const persistSort = async (patches: Array<{ id: string; sort: number }>) => {
    await Promise.all(
      patches.map((p) => updateOne({ resource: 'skill', id: p.id, values: { sort: p.sort } })),
    );
    void query.refetch();
  };

  const onMoveRow = (id: string, delta: -1 | 1) => {
    const patch = adjacentSortSwap(rows, id, delta === -1 ? 'up' : 'down');
    if (patch) void persistSort(patch);
  };

  const onDragTo = (ids: string[]) => {
    void persistSort(sortOrderPatches(ids));
  };

  const saveCreate = async () => {
    if (!createDraft) return;
    const parsed = skillRowSchema.safeParse(createDraft);
    if (!parsed.success) {
      setCreateErrors(zodErrorsByPath(parsed.error));
      return;
    }
    setCreateErrors({});
    await createOne({ resource: 'skill', values: parsed.data });
    setCreateOpen(false);
    setCreateDraft(null);
    void query.refetch();
  };

  if (query.isLoading) {
    return <SkeletonForm label={aboutText.profileLoading} fields={4} />;
  }
  if (query.isError) {
    return (
      <p className="note note--bad" role="alert">
        {aboutText.loadError}
      </p>
    );
  }

  return (
    <>
      <PanelToolbar intro={aboutText.intro.skills}>
        <button
          className="btn"
          type="button"
          onClick={() => {
            setCreateDraft(emptySkill(nextSortValue(rows)));
            setCreateErrors({});
            setCreateOpen(true);
          }}
        >
          {aboutText.newSkill}
        </button>
      </PanelToolbar>
      <ListDetailLayout
        detailTitle={form.draft?.name}
        list={
          <SkillsListView
            rows={filtered}
            title={aboutText.skillsTitle(rows.length, rows.filter((r) => r.featured).length)}
            selectedId={selectedId}
            groupFilter={groupFilter}
            onGroupFilter={setGroupFilter}
            onSelect={setSelectedId}
            onMoveRow={onMoveRow}
            onDragTo={onDragTo}
            narrowedByFilter={groupFilter !== 'all'}
          />
        }
        detail={
          selectedId && form.draft ? (
            <SkillsFormView
              draft={form.draft}
              errors={form.errors}
              busy={form.formLoading}
              showDelete
              onField={form.setField}
              onSave={() => void form.save()}
              onDiscard={form.discard}
              onDelete={() => setConfirmDelete(true)}
            />
          ) : null
        }
        onCloseDetail={() => setSelectedId(null)}
      />
      <RecordDialog
        open={createOpen}
        title={aboutText.newRecord}
        onClose={() => {
          setCreateOpen(false);
          setCreateDraft(null);
        }}
      >
        {createDraft ? (
          <SkillsFormView
            draft={createDraft}
            errors={createErrors}
            onField={(path, value) =>
              setCreateDraft((prev) =>
                prev ? setValueAtPath(prev, path, value) : prev,
              )
            }
            onSave={() => void saveCreate()}
            onDiscard={() => setCreateDraft(emptySkill(nextSortValue(rows)))}
          />
        ) : null}
      </RecordDialog>
      <ConfirmDialog
        open={confirmDelete}
        title={aboutText.deleteTitle}
        message={aboutText.deleteMessage}
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => {
          if (!selectedId) return;
          void removeOne({ resource: 'skill', id: selectedId }).then(() => {
            setSelectedId(null);
            void query.refetch();
          });
        }}
      />
    </>
  );
}