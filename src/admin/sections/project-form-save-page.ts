import type { ProjectMediaRow, ProjectRow } from '../../content/schema';
import { projectRowSchema } from '../../content/schema';
import { zodErrorsByPath } from '../kit/zod-form-errors';
import { supabaseClient } from '../supabase-client';
import { persistProjectBlockMedia } from '../media/persist-block-media';
import { persistProjectCoverHeroMedia } from '../projects/project-form-media-save';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { parseMetricsJson } from '../projects/projects-helpers';
import { projectsText } from '../projects/projects-text';
import type { PublishCheckInput } from '../projects/publish-checks';
import { publishChecksPass } from '../projects/publish-checks';

import { savePageRowsWithRefine, type PageRowsRefineMutations } from './page-rows-refine-save';
import type { PageRowsDraft } from './page-rows-save';

export type ProjectFormSavePageInput = {
  draft: ProjectRow;
  metricsText: string;
  publishInput: PublishCheckInput | null;
  mediaSlots: Partial<Record<'cover' | 'hero', SlotMediaState>>;
  blockMediaByBlockId: Record<string, SlotMediaState[]>;
  pageDraft: PageRowsDraft | null;
  savedPageRows: PageRowsDraft;
  savedMedia: ProjectMediaRow[];
  mutate: PageRowsRefineMutations & {
    projectUpdate: (values: ProjectRow) => Promise<void>;
    projectMediaCreate: (values: ProjectMediaRow) => Promise<void>;
    projectMediaUpdate: (row: ProjectMediaRow) => Promise<void>;
  };
};

export type ProjectFormSavePageResult =
  | { ok: true }
  | { ok: false; metricsError?: string; fieldErrors?: Record<string, string>; mediaError?: string; pageError?: string };

export async function runProjectFormSavePage(
  input: ProjectFormSavePageInput,
): Promise<ProjectFormSavePageResult> {
  const {
    draft,
    metricsText,
    publishInput,
    mediaSlots,
    blockMediaByBlockId,
    pageDraft,
    savedPageRows,
    savedMedia,
    mutate,
  } = input;
  if (draft.published && publishInput && !publishChecksPass(publishInput)) {
    return { ok: false };
  }

  const parsed = parseMetricsJson(metricsText);
  if (!parsed.ok) return { ok: false, metricsError: projectsText.metricsInvalid };

  const merged = { ...draft, metrics: parsed.value };
  const valid = projectRowSchema.safeParse(merged);
  if (!valid.success) {
    return { ok: false, fieldErrors: zodErrorsByPath(valid.error) };
  }
  if (valid.data.published && publishInput && !publishChecksPass(publishInput)) {
    return { ok: false };
  }

  const mediaErr = await persistProjectCoverHeroMedia(
    supabaseClient,
    mediaSlots,
    async (values) => {
      await mutate.projectMediaCreate(values);
    },
    async (values) => {
      await mutate.projectMediaUpdate(values);
    },
  );
  if (mediaErr) return { ok: false, mediaError: mediaErr };

  let blockIdMap = new Map<string, string>();
  try {
    if (pageDraft) {
      const pageResult = await savePageRowsWithRefine(savedPageRows, pageDraft, {
        create: mutate.create,
        update: mutate.update,
        deleteOne: mutate.deleteOne,
      });
      blockIdMap = pageResult.blockIdByDraft;
    }
  } catch {
    return { ok: false, pageError: projectsText.pageSaveError };
  }

  const blockMediaErr = await persistProjectBlockMedia({
    client: supabaseClient,
    projectId: draft.id,
    draftBlocks: pageDraft?.blocks ?? [],
    savedMedia,
    blockIdMap,
    statesByBlockId: blockMediaByBlockId,
    createRow: async (values) => {
      await mutate.projectMediaCreate(values);
    },
    updateRow: async (values) => {
      await mutate.projectMediaUpdate(values);
    },
    deleteRow: async (id) => {
      await mutate.deleteOne({ resource: 'project_media', id });
    },
  });
  if (blockMediaErr) return { ok: false, mediaError: blockMediaErr };

  await mutate.projectUpdate(valid.data);
  return { ok: true };
}