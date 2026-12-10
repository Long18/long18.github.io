import { useEffect, useMemo } from 'react';

import type { ProjectBlockRow, ProjectMediaRow, ProjectMediaSlot, ProjectSectionRow } from '../../content/schema';
import { SectionsEditor } from '../sections/sections-editor';
import { useProjectPageDraft } from '../sections/use-project-page-draft';
import type { PageRowsDraft } from '../sections/page-rows-save';
import { ProjectFormMediaSlot, type SlotMediaState } from './project-form-media-slot';
import { projectMediaLabels } from './project-media-labels';
import { SkeletonForm } from '../kit/skeleton-form';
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
  const savedDraft = useMemo(() => ({ sections, blocks }), [sections, blocks]);

  useEffect(() => {
    if (JSON.stringify(draft) === JSON.stringify(savedDraft)) return;
    onPageDraft?.(draft);
  }, [draft, onPageDraft, savedDraft]);

  return (
    <div>
      <p className="note" style={{ marginBottom: 'var(--space-3)' }}>
        {projectsText.fields.pageImagesNote}
      </p>
      <section className="card" style={{ marginBottom: 'var(--space-3)' }}>
        <div className="card__head">
          <h2>{projectsText.fields.heroCardTitle}</h2>
          <span className="muted" style={{ fontSize: 'var(--text-caption)' }}>
            {projectsText.fields.heroCardNote}
          </span>
        </div>
        <div className="card__body">
          <ProjectFormMediaSlot
            projectId={projectId}
            slot="hero"
            media={media}
            label={projectMediaLabels.hero}
            onStateChange={onMediaState}
            disabled={mediaDisabled}
            compact
          />
        </div>
      </section>
      {pageLoading ? (
        <SkeletonForm label={projectsText.loading} fields={2} />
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