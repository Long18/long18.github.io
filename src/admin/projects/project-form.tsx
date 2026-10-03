import { useCreate, useDelete, useUpdate } from '@refinedev/core';
import { useCallback, useMemo, useRef, useState } from 'react';

import type { CategoryRow, ProjectMediaSlot, ProjectRow } from '../../content/schema';
import { projectRowSchema } from '../../content/schema';
import type { PageRowsDraft } from '../sections/page-rows-save';
import { runProjectFormSavePage } from '../sections/project-form-save-page';
import type { SlotMediaState } from './project-form-media-slot';
import { ConfirmDialog } from '../kit/confirm-dialog';
import { useZodForm } from '../kit/use-zod-form';

import { useProjectPageRows } from './project-form-page-rows';
import { ProjectFormView } from './project-form-view';
import { useProjectFormBlockMediaHandlers } from './project-form-block-media-handlers';
import { publishCheckFailures, publishChecksPass } from './publish-checks';
import { projectsText } from './projects-text';

type ProjectFormProps = {
  projectId: string;
  categories: CategoryRow[];
  onDeleted: () => void;
};

type ConfirmKind = 'unpublish' | 'delete' | null;

export function ProjectForm({ projectId, categories, onDeleted }: ProjectFormProps) {
  const { draft, errors, setField, discard, formLoading } = useZodForm<ProjectRow>({
    resource: 'project',
    id: projectId,
    schema: projectRowSchema,
  });
  const pageRows = useProjectPageRows(projectId);
  const { mutate: updateRow, mutation: updateMutation } = useUpdate();
  const updatePending = updateMutation.isPending;
  const { mutate: deleteRow } = useDelete();
  const { mutateAsync: createRow } = useCreate();
  const { mutateAsync: updateRowMutate } = useUpdate();
  const { mutateAsync: deleteRowMutate } = useDelete();
  const mediaSlotsRef = useRef<Partial<Record<ProjectMediaSlot, SlotMediaState>>>({});
  const { blockMediaRef, onBlockMediaState, onBlockMediaClear } =
    useProjectFormBlockMediaHandlers();
  const pageDraftRef = useRef<PageRowsDraft | null>(null);
  const [mediaSaveError, setMediaSaveError] = useState<string | null>(null);
  const [pageSaveError, setPageSaveError] = useState<string | null>(null);
  const [metricsBindId, setMetricsBindId] = useState('');
  const [metricsText, setMetricsText] = useState('');
  const [metricsError, setMetricsError] = useState<string | null>(null);
  const [saveErrors, setSaveErrors] = useState<Record<string, string>>({});
  const [confirm, setConfirm] = useState<ConfirmKind>(null);

  const publishInput = useMemo(() => {
    if (!draft) return null;
    return {
      project: draft,
      sections: pageRows.sections,
      blocks: pageRows.blocks,
      media: pageRows.media,
    };
  }, [draft, pageRows.blocks, pageRows.media, pageRows.sections]);

  const publishFailures = useMemo(
    () => (publishInput ? publishCheckFailures(publishInput) : []),
    [publishInput],
  );
  const publishReady = publishFailures.length === 0;

  if (draft && draft.id !== metricsBindId) {
    setMetricsBindId(draft.id);
    setMetricsText(JSON.stringify(draft.metrics, null, 2));
    setMetricsError(null);
  }

  const onPublishedChange = useCallback(
    (next: boolean) => {
      if (!draft) return;
      if (next && publishInput && !publishChecksPass(publishInput)) return;
      setField('published', next);
    },
    [draft, publishInput, setField],
  );

  const onMediaState = useCallback((slot: ProjectMediaSlot, state: SlotMediaState) => {
    mediaSlotsRef.current[slot] = state;
  }, []);

  const onPageDraft = useCallback((next: PageRowsDraft) => {
    pageDraftRef.current = next;
  }, []);

  const savedPageRows = useMemo(
    () => ({ sections: pageRows.sections, blocks: pageRows.blocks }),
    [pageRows.blocks, pageRows.sections],
  );

  const onSave = useCallback(async () => {
    if (!draft) return;
    setSaveErrors({});
    setMediaSaveError(null);
    setPageSaveError(null);
    setMetricsError(null);
    const result = await runProjectFormSavePage({
      draft,
      metricsText,
      publishInput,
      mediaSlots: mediaSlotsRef.current,
      blockMediaByBlockId: blockMediaRef.current,
      pageDraft: pageDraftRef.current,
      savedPageRows,
      savedMedia: pageRows.media,
      mutate: {
        create: (args) => createRow(args),
        update: (args) => updateRowMutate(args),
        deleteOne: (args) => deleteRowMutate(args),
        projectUpdate: async (values) => {
          await updateRowMutate({ resource: 'project', id: draft.id, values });
        },
        projectMediaCreate: async (values) => {
          await createRow({ resource: 'project_media', values });
        },
        projectMediaUpdate: async (values) => {
          await updateRowMutate({ resource: 'project_media', id: values.id, values });
        },
      },
    });
    if (!result.ok) {
      if (result.metricsError) setMetricsError(result.metricsError);
      if (result.fieldErrors) setSaveErrors(result.fieldErrors);
      if (result.mediaError) setMediaSaveError(result.mediaError);
      if (result.pageError) setPageSaveError(result.pageError);
    }
  }, [blockMediaRef, createRow, deleteRowMutate, draft, metricsText, pageRows.media, publishInput, savedPageRows, updateRowMutate]);

  const onDelete = () => {
    if (!draft) return;
    setConfirm(draft.published ? 'unpublish' : 'delete');
  };

  const onConfirmDelete = () => {
    if (!draft) return;
    if (confirm === 'unpublish') {
      updateRow({ resource: 'project', id: draft.id, values: { published: false } });
      return;
    }
    deleteRow({ resource: 'project', id: draft.id }, { onSuccess: () => onDeleted() });
  };

  if (!draft) {
    return <p className="text-sm text-zinc-400">{projectsText.loading}</p>;
  }

  return (
    <>
      <ProjectFormView
        draft={draft}
        categories={categories}
        errors={{ ...errors, ...saveErrors }}
        metricsText={metricsText}
        metricsError={metricsError}
        saving={formLoading || updatePending}
        publishFailures={publishFailures}
        saveBlockedByPublish={draft.published && !publishReady}
        publishedToggleDisabled={!draft.published && !publishReady}
        media={pageRows.media}
        sections={pageRows.sections}
        blocks={pageRows.blocks}
        pageRowsLoading={pageRows.loading}
        onMediaState={onMediaState}
        onPageDraft={onPageDraft}
        onBlockMediaState={onBlockMediaState}
        onBlockMediaClear={onBlockMediaClear}
        mediaDisabled={formLoading || updatePending}
        onField={setField}
        mediaSaveError={mediaSaveError ?? pageSaveError}
        onMetricsText={setMetricsText}
        onPublishedChange={onPublishedChange}
        onSave={onSave}
        onDiscard={discard}
        onDelete={onDelete}
      />
      <ConfirmDialog
        open={confirm !== null}
        title={confirm === 'unpublish' ? projectsText.confirmUnpublishTitle : projectsText.confirmDeleteTitle}
        message={confirm === 'unpublish' ? projectsText.confirmUnpublishBody : projectsText.confirmDeleteBody}
        onConfirm={onConfirmDelete}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}