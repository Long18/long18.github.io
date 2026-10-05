import { useCallback, type Dispatch, type MutableRefObject, type SetStateAction } from 'react';
import type { UseCreateReturnType, UseUpdateReturnType, UseDeleteReturnType } from '@refinedev/core';

import type { ProjectMediaRow, ProjectRow } from '../../content/schema';
import { runProjectFormSavePage } from '../sections/project-form-save-page';
import type { PageRowsDraft } from '../sections/page-rows-save';
import type { PublishCheckInput } from './publish-checks';
import type { SlotMediaState } from './project-form-media-slot';
import { needsPublishedSlugConfirm } from './project-form-slug-guard';
import type { ProjectFormConfirmKind } from './project-form-confirm-dialog';

type SaveHookArgs = {
  draft: ProjectRow | null;
  savedSlug: string | undefined;
  metricsText: string;
  publishInput: PublishCheckInput | null;
  mediaSlotsRef: MutableRefObject<Partial<Record<'cover' | 'hero', SlotMediaState>>>;
  blockMediaRef: MutableRefObject<Record<string, SlotMediaState[]>>;
  pageDraftRef: MutableRefObject<PageRowsDraft | null>;
  savedPageRows: PageRowsDraft;
  savedMedia: ProjectMediaRow[];
  createRow: UseCreateReturnType['mutateAsync'];
  updateRowMutate: UseUpdateReturnType['mutateAsync'];
  deleteRowMutate: UseDeleteReturnType['mutateAsync'];
  setSaveErrors: Dispatch<SetStateAction<Record<string, string>>>;
  setMediaSaveError: Dispatch<SetStateAction<string | null>>;
  setPageSaveError: Dispatch<SetStateAction<string | null>>;
  setMetricsError: Dispatch<SetStateAction<string | null>>;
  setConfirm: Dispatch<SetStateAction<ProjectFormConfirmKind | null>>;
};

export function useProjectFormSave({
  draft,
  savedSlug,
  metricsText,
  publishInput,
  mediaSlotsRef,
  blockMediaRef,
  pageDraftRef,
  savedPageRows,
  savedMedia,
  createRow,
  updateRowMutate,
  deleteRowMutate,
  setSaveErrors,
  setMediaSaveError,
  setPageSaveError,
  setMetricsError,
  setConfirm,
}: SaveHookArgs) {
  const runSave = useCallback(async () => {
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
      savedMedia,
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
    if (result.ok) return;
    if (result.metricsError) setMetricsError(result.metricsError);
    if (result.fieldErrors) setSaveErrors(result.fieldErrors);
    if (result.mediaError) setMediaSaveError(result.mediaError);
    if (result.pageError) setPageSaveError(result.pageError);
  }, [
    blockMediaRef,
    createRow,
    deleteRowMutate,
    draft,
    mediaSlotsRef,
    metricsText,
    pageDraftRef,
    publishInput,
    savedMedia,
    savedPageRows,
    setMediaSaveError,
    setMetricsError,
    setPageSaveError,
    setSaveErrors,
    updateRowMutate,
  ]);

  const onSave = useCallback(async () => {
    if (!draft) return;
    if (needsPublishedSlugConfirm(draft.published, savedSlug, draft.slug)) {
      setConfirm('slug');
      return;
    }
    await runSave();
  }, [draft, runSave, savedSlug, setConfirm]);

  return { runSave, onSave };
}