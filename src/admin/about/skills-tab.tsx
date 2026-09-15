import { useCreate, useDelete, useList } from '@refinedev/core';
import { useMemo, useState } from 'react';

import { skillRowSchema, type SkillRow } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { useZodForm } from '../kit/use-zod-form';
import { setValueAtPath, zodErrorsByPath } from '../kit/zod-form-errors';

import { RecordDialog } from '../kit/record-dialog';
import { nextSortValue } from './about-sort';
import { filterSkillsByGroup, type SkillGroupFilter } from './skill-group-filter';
import { aboutText } from './about-text';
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
    return <p className="text-sm text-zinc-400">{aboutText.profileLoading}</p>;
  }
  if (query.isError) {
    return <p className="text-sm text-red-400">{aboutText.loadError}</p>;
  }

  return (
    <>
      <ListDetailLayout
        list={
          <SkillsListView
            rows={filtered}
            groupFilter={groupFilter}
            onGroupFilter={setGroupFilter}
            onSelect={setSelectedId}
            onNew={() => {
              setCreateDraft(emptySkill(nextSortValue(rows)));
              setCreateErrors({});
              setCreateOpen(true);
            }}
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