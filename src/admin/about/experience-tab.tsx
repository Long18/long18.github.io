import { useCreate, useDelete, useList, useUpdate } from '@refinedev/core';
import { useState } from 'react';

import { experienceRowSchema, type ExperienceRow } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { PanelToolbar } from '../projects/panel-toolbar';
import { useZodForm } from '../kit/use-zod-form';
import { setValueAtPath, zodErrorsByPath } from '../kit/zod-form-errors';

import { RecordDialog } from '../kit/record-dialog';
import { adjacentSortSwap, nextSortValue, sortOrderPatches } from './about-sort';
import { aboutText } from './about-text';
import { SkeletonForm } from '../kit/skeleton-form';
import { ExperienceFormView } from './experience-form-view';
import { ExperienceListView } from './experience-list-view';

function emptyExperience(sort: number): ExperienceRow {
  return {
    id: crypto.randomUUID(),
    company: '',
    role: { en: '' },
    started_on: `${new Date().getFullYear()}-01-01`,
    ended_on: null,
    summary: { en: '' },
    highlights: [],
    tech: [],
    sort,
  };
}

export function ExperienceTab() {
  const { query } = useList<ExperienceRow>({ resource: 'experience' });
  const { mutateAsync: updateOne } = useUpdate();
  const { mutateAsync: createOne } = useCreate();
  const { mutateAsync: removeOne } = useDelete();

  const rows = query.data?.data ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDraft, setCreateDraft] = useState<ExperienceRow | null>(null);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useZodForm({
    resource: 'experience',
    id: selectedId ?? undefined,
    schema: experienceRowSchema,
    action: 'edit',
  });

  const persistSort = async (patches: Array<{ id: string; sort: number }>) => {
    await Promise.all(
      patches.map((p) =>
        updateOne({ resource: 'experience', id: p.id, values: { sort: p.sort } }),
      ),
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

  const openCreate = () => {
    setCreateDraft(emptyExperience(nextSortValue(rows)));
    setCreateErrors({});
    setCreateOpen(true);
  };

  const saveCreate = async () => {
    if (!createDraft) return;
    const parsed = experienceRowSchema.safeParse(createDraft);
    if (!parsed.success) {
      setCreateErrors(zodErrorsByPath(parsed.error));
      return;
    }
    setCreateErrors({});
    await createOne({ resource: 'experience', values: parsed.data });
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
      <PanelToolbar intro={aboutText.intro.experience}>
        <button className="btn" type="button" onClick={openCreate}>
          {aboutText.newEntry}
        </button>
      </PanelToolbar>
      <ListDetailLayout
        detailTitle={form.draft?.company}
        list={
          <ExperienceListView
            rows={rows}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onMoveRow={onMoveRow}
            onDragTo={onDragTo}
          />
        }
        detail={
          selectedId && form.draft ? (
            <ExperienceFormView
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
          <ExperienceFormView
            draft={createDraft}
            errors={createErrors}
            onField={(path, value) =>
              setCreateDraft((prev) =>
                prev ? setValueAtPath(prev, path, value) : prev,
              )
            }
            onSave={() => void saveCreate()}
            onDiscard={() => setCreateDraft(emptyExperience(nextSortValue(rows)))}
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
          void removeOne({ resource: 'experience', id: selectedId }).then(() => {
            setSelectedId(null);
            void query.refetch();
          });
        }}
      />
    </>
  );
}