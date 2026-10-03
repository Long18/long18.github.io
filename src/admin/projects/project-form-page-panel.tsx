import { useEffect } from 'react';

import type { ProjectBlockRow, ProjectMediaRow, ProjectMediaSlot, ProjectSectionRow } from '../../content/schema';
import { SectionsEditor } from '../sections/sections-editor';
import { useProjectPageDraft } from '../sections/use-project-page-draft';
import type { PageRowsDraft } from '../sections/page-rows-save';
import { ProjectFormMediaSlot, type SlotMediaState } from './project-form-media-slot';
import { projectMediaLabels } from './project-media-labels';
import { projectsText } from './projects-text';

export type ProjectFormPagePanelProps = {
  projectId: string;
  sections: ProjectSectionRow[];
  blocks: ProjectBlockRow[];
  media: ProjectMediaRow[];
  onMediaState: (slot: ProjectMediaSlot, state: SlotMediaState) => void;
  onPageDraft?: (draft: PageRowsDraft) => void;
  onBlockMediaState?: (blockId: string, states: SlotMediaState[]) => void;
  onBlockMediaClear?: (blockId: string) => void;
  mediaDisabled?: boolean;
  pageLoading?: boolean;
};

export function ProjectFormPagePanel({
  projectId,
  sections,
  blocks,
  media,
  onMediaState,
  onPageDraft,
  onBlockMediaState,
  onBlockMediaClear,
  mediaDisabled,
  pageLoading,
}: ProjectFormPagePanelProps) {
  const { draft, setDraft } = useProjectPageDraft(sections, blocks);

  useEffect(() => {
    onPageDraft?.(draft);
  }, [draft, onPageDraft]);

  return (
    <div className="space-y-6">
      <ProjectFormMediaSlot
        projectId={projectId}
        slot="hero"
        media={media}
        label={projectMediaLabels.hero}
        onStateChange={onMediaState}
        disabled={mediaDisabled}
      />
      {pageLoading ? (
        <p className="text-sm text-zinc-500">{projectsText.loading}</p>
      ) : (
        <SectionsEditor
          projectId={projectId}
          media={media}
          draft={draft}
          onDraft={setDraft}
          onBlockMediaState={onBlockMediaState}
          onBlockMediaClear={onBlockMediaClear}
          mediaDisabled={mediaDisabled}
        />
      )}
    </div>
  );
}