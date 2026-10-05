import { useCreate, useDelete, useUpdate } from '@refinedev/core';
import { useCallback, useMemo, useRef, useState } from 'react';

import type { CategoryRow, ProjectMediaSlot, ProjectRow } from '../../content/schema';
import { projectRowSchema } from '../../content/schema';
import type { PageRowsDraft } from '../sections/page-rows-save';
import type { SlotMediaState } from './project-form-media-slot';
import { useZodForm } from '../kit/use-zod-form';

import { useProjectPageRows } from './project-form-page-rows';
import { ProjectFormView } from './project-form-view';
import { useProjectFormBlockMediaHandlers } from './project-form-block-media-handlers';
import { publishCheckFailures, publishChecksPass } from './publish-checks';
import {
  ProjectFormConfirmDialog,
  type ProjectFormConfirmKind,
} from './project-form-confirm-dialog';
import { useProjectFormSave } from './project-form-save-hook';
import { projectsText } from './projects-text';

type ProjectFormProps = {
  projectId: string;
  categories: CategoryRow[];
  onDeleted: () => void;
};

export function ProjectForm({ projectId, categories, onDeleted }: ProjectFormProps) {
  const { draft, saved, errors, setField, discard, formLoading } = useZodForm<ProjectRow>({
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
  const [confirm, setConfirm] = useState<ProjectFormConfirmKind | null>(null);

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

  const { runSave, onSave } = useProjectFormSave({
    draft,
    savedSlug: saved?.slug,
    metricsText,
    publishInput,
    mediaSlotsRef,
    blockMediaRef,
    pageDraftRef,
    savedPageRows,
    savedMedia: pageRows.media,
    createRow,
    updateRowMutate,
    deleteRowMutate,
    setSaveErrors,
    setMediaSaveError,
    setPageSaveError,
    setMetricsError,
    setConfirm,
  });

  const onDelete = () => {
    if (!draft) return;
    setConfirm(draft.published ? 'unpublish' : 'delete');
  };

  const onConfirmDialog = () => {
    if (!draft) return;
    if (confirm === 'slug') {
      setConfirm(null);
      void runSave();
      return;
    }
    if (confirm === 'unpublish') {
      updateRow({ resource: 'project', id: draft.id, values: { published: false } });
      setConfirm(null);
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
      <ProjectFormConfirmDialog
        kind={confirm}
        onConfirm={onConfirmDialog}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}