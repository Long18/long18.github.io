import type { ProjectMediaRow } from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import type { PageRowsDraft } from './page-rows-save';
import { newSectionRow } from './page-row-defaults';
import { SectionEditor } from './section-editor';
import { sectionsForProject } from './section-reorder';
import { projectsText } from '../projects/projects-text';

type SectionsEditorProps = {
  projectId: string;
  media: ProjectMediaRow[];
  draft: PageRowsDraft;
  onDraft: (next: PageRowsDraft) => void;
  onBlockMediaState?: (blockId: string, states: SlotMediaState[]) => void;
  onBlockMediaClear?: (blockId: string) => void;
  mediaDisabled?: boolean;
};

export function SectionsEditor({
  projectId,
  media,
  draft,
  onDraft,
  onBlockMediaState,
  onBlockMediaClear,
  mediaDisabled,
}: SectionsEditorProps) {
  const sections = sectionsForProject(draft.sections, projectId);

  const addSection = () => {
    onDraft({
      ...draft,
      sections: [...draft.sections, newSectionRow(projectId, draft.sections)],
    });
  };

  return (
    <div className="space-y-4">
      {sections.length === 0 ? (
        <p className="text-sm text-zinc-500">{projectsText.sections.empty}</p>
      ) : null}
      {sections.map((section, index) => (
        <SectionEditor
          key={section.id}
          projectId={projectId}
          media={media}
          section={section}
          index={index}
          total={sections.length}
          draft={draft}
          onDraft={onDraft}
          onBlockMediaState={onBlockMediaState}
          onBlockMediaClear={onBlockMediaClear}
          mediaDisabled={mediaDisabled}
        />
      ))}
      <button
        type="button"
        className="rounded border border-zinc-700 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-800"
        onClick={addSection}
      >
        {projectsText.sections.addSection}
      </button>
    </div>
  );
}