import type { ProjectBlockRow, ProjectMediaRow, ProjectSectionRow } from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { adminText } from '../admin-text';
import { projectsText } from '../projects/projects-text';
import { BlockFormPanel } from './block-form-panel';
import { MoveButtons } from './move-buttons';

type SectionBlockItemProps = {
  projectId: string;
  media: ProjectMediaRow[];
  block: ProjectBlockRow;
  index: number;
  total: number;
  sections: ProjectSectionRow[];
  onChange: (block: ProjectBlockRow) => void;
  onRemove: () => void;
  onMove: (delta: -1 | 1) => void;
  onMoveToSection: (sectionId: string) => void;
  onBlockMediaState: (states: SlotMediaState[]) => void;
  mediaDisabled?: boolean;
};

export function SectionBlockItem({
  projectId,
  media,
  block,
  index,
  total,
  sections,
  onChange,
  onRemove,
  onMove,
  onMoveToSection,
  onBlockMediaState,
  mediaDisabled,
}: SectionBlockItemProps) {
  const summary = block.body?.en?.slice(0, 64) || block.items.length
    ? `${block.items.length} row${block.items.length === 1 ? '' : 's'}`
    : projectsText.sections.blockEmpty;

  return (
    <details className="rounded border border-zinc-800 bg-zinc-900/40">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm">
        <span className="font-medium text-amber-400">{projectsText.sections.blockKinds[block.kind]}</span>
        <span className="min-w-0 flex-1 truncate text-zinc-400">{summary}</span>
        <MoveButtons
          onUp={() => onMove(-1)}
          onDown={() => onMove(1)}
          upDisabled={index === 0}
          downDisabled={index === total - 1}
        />
        <button
          type="button"
          className="rounded border border-zinc-700 px-2 py-0.5 text-xs"
          aria-label={adminText.kit.removeRow}
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
        >
          ✕
        </button>
      </summary>
      <div className="space-y-3 border-t border-zinc-800 p-3">
        {sections.length > 1 ? (
          <label className="flex flex-col gap-1 text-xs text-zinc-400">
            {projectsText.sections.moveBlockTo}
            <select
              className="rounded border border-zinc-700 bg-zinc-900 px-2 py-1 text-sm text-zinc-100"
              value={block.section_id}
              onChange={(e) => onMoveToSection(e.target.value)}
            >
              {sections.map((section) => (
                <option key={section.id} value={section.id}>
                  {section.title.en}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <BlockFormPanel
          projectId={projectId}
          block={block}
          media={media}
          onChange={onChange}
          onBlockMediaState={onBlockMediaState}
          disabled={mediaDisabled}
        />
      </div>
    </details>
  );
}