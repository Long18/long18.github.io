import { useCreate, useDelete, useUpdate } from '@refinedev/core';
import { useCallback, useMemo, useRef, useState } from 'react';

import { projectRowSchema, type CategoryRow, type ProjectMediaSlot, type ProjectRow } from '../../content/schema';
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
import { clearPendingMediaRefs, projectRowDirty } from './project-form-editing';
import { useProjectMetricsBind } from './project-form-metrics-bind';
import { useProjectFormSave } from './project-form-save-hook';
import { useProjectPreviewDraftState } from './editor/preview/use-project-preview-draft-state';
import { SkeletonForm } from '../kit/skeleton-form';
import { parseMetricsJson } from './projects-helpers';
import { projectsText } from './projects-text';

type ProjectFormProps = {
  projectId: string;
  categories: CategoryRow[];
  backHref: string;
  metaLine?: string;
  onDeleted: () => void;
};

export function ProjectForm({ projectId, categories, backHref, metaLine, onDeleted }: ProjectFormProps) {
  const { draft, saved, errors, setField, formLoading } = useZodForm<ProjectRow>({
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
  const [pendingDirty, setPendingDirty] = useState(false);
  const pageDraftRef = useRef<PageRowsDraft | null>(null);
  const markDirty = useCallback(() => setPendingDirty(true), []);
  const previewDraft = useProjectPreviewDraftState(
    pageDraftRef,
    mediaSlotsRef,
    { onBlockMediaState, onBlockMediaClear },
    markDirty,
  );
  const [mediaSaveError, setMediaSaveError] = useState<string | null>(null);
  const [pageSaveError, setPageSaveError] = useState<string | null>(null);
  const { metricsText, setMetricsText, metricsError, setMetricsError } = useProjectMetricsBind(draft);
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
  const setFieldDirty = useCallback(
    (path: string, value: unknown) => {
      setField(path, value);
      setPendingDirty(true);
    },
    [setField],
  );

  const onPublishedChange = useCallback(
    (next: boolean) => {
      if (!draft) return;
      if (next && publishInput && !publishChecksPass(publishInput)) return;
      setFieldDirty('published', next);
    },
    [draft, publishInput, setFieldDirty],
  );

  const dirty = pendingDirty || projectRowDirty(saved, draft);

  const savedPageRows = useMemo(
    () => ({ sections: pageRows.sections, blocks: pageRows.blocks }),
    [pageRows.blocks, pageRows.sections],
  );

  const clearUnsavedExtras = useCallback(() => {
    clearPendingMediaRefs({ mediaSlotsRef, pageDraftRef, blockMediaRef });
    previewDraft.resetPreviewDraft();
    setPendingDirty(false);
  }, [blockMediaRef, previewDraft]);

  const { runSave, onSave: saveFromHook } = useProjectFormSave({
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

  const onSave = async () => {
    await saveFromHook();
    clearUnsavedExtras();
  };

  const onConfirmDialog = () => {
    if (!draft) return;
    if (confirm === 'slug') {
      setConfirm(null);
      void runSave().then(() => clearUnsavedExtras());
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
    return <SkeletonForm label={projectsText.loading} fields={8} />;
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
        dirty={dirty}
        backHref={backHref}
        metaLine={metaLine}
        publishFailures={publishFailures}
        saveBlockedByPublish={draft.published && publishFailures.length > 0}
        publishedToggleDisabled={!draft.published && publishFailures.length > 0}
        media={pageRows.media}
        sections={pageRows.sections}
        blocks={pageRows.blocks}
        pageRowsLoading={pageRows.loading}
        onMediaState={previewDraft.onMediaState}
        onPageDraft={previewDraft.onPageDraft}
        onBlockMediaState={previewDraft.onBlockMediaDirty}
        onBlockMediaClear={previewDraft.onBlockMediaClearDirty}
        mediaDisabled={formLoading || updatePending}
        previewDraft={previewDraft}
        onField={setFieldDirty}
        mediaSaveError={mediaSaveError ?? pageSaveError}
        onMetricsText={(value) => {
          setMetricsText(value);
          const parsed = parseMetricsJson(value);
          if (parsed.ok) setFieldDirty('metrics', parsed.value);
          else setPendingDirty(true);
        }}
        onPublishedChange={onPublishedChange}
        onSave={onSave}
      />
      <ProjectFormConfirmDialog
        kind={confirm}
        onConfirm={onConfirmDialog}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}