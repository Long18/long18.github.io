import { useCreate, useDelete, useList } from '@refinedev/core';
import { useState } from 'react';

import { educationRowSchema, type EducationRow } from '../../content/schema';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { ListDetailLayout } from '../kit/list-detail-layout';
import { PanelToolbar } from '../projects/panel-toolbar';
import { useZodForm } from '../kit/use-zod-form';
import { setValueAtPath, zodErrorsByPath } from '../kit/zod-form-errors';

import { RecordDialog } from '../kit/record-dialog';
import { aboutText } from './about-text';
import { SkeletonForm } from '../kit/skeleton-form';
import { EducationFormView } from './education-form-view';
import { EducationListView } from './education-list-view';

function emptyEducation(): EducationRow {
  return {
    id: crypto.randomUUID(),
    school: '',
    degree: { en: '' },
    started_on: `${new Date().getFullYear()}-01-01`,
    ended_on: null,
    note: { en: '' },
  };
}

export function EducationTab() {
  const { query } = useList<EducationRow>({ resource: 'education' });
  const { mutateAsync: createOne } = useCreate();
  const { mutateAsync: removeOne } = useDelete();

  const rows = query.data?.data ?? [];
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [createDraft, setCreateDraft] = useState<EducationRow | null>(null);
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const form = useZodForm({
    resource: 'education',
    id: selectedId ?? undefined,
    schema: educationRowSchema,
    action: 'edit',
  });

  const saveCreate = async () => {
    if (!createDraft) return;
    const parsed = educationRowSchema.safeParse(createDraft);
    if (!parsed.success) {
      setCreateErrors(zodErrorsByPath(parsed.error));
      return;
    }
    setCreateErrors({});
    await createOne({ resource: 'education', values: parsed.data });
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
      <PanelToolbar intro={aboutText.intro.education}>
        <button
          className="btn"
          type="button"
          onClick={() => {
            setCreateDraft(emptyEducation());
            setCreateErrors({});
            setCreateOpen(true);
          }}
        >
          {aboutText.newEntry}
        </button>
      </PanelToolbar>
      <ListDetailLayout
        detailTitle={form.draft?.school}
        list={<EducationListView rows={rows} selectedId={selectedId} onSelect={setSelectedId} />}
        detail={
          selectedId && form.draft ? (
            <EducationFormView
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
          <EducationFormView
            draft={createDraft}
            errors={createErrors}
            onField={(path, value) =>
              setCreateDraft((prev) =>
                prev ? setValueAtPath(prev, path, value) : prev,
              )
            }
            onSave={() => void saveCreate()}
            onDiscard={() => setCreateDraft(emptyEducation())}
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
          void removeOne({ resource: 'education', id: selectedId }).then(() => {
            setSelectedId(null);
            void query.refetch();
          });
        }}
      />
    </>
  );
}