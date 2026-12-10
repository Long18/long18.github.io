import { X } from 'runeicons-react';

import type { ProjectBlockRow, ProjectMediaRow, ProjectSectionRow } from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { adminText } from '../admin-text';
import { projectsText } from '../projects/projects-text';
import { BlockFormPanel } from './block-form-panel';
import { BlockMediaThumbs } from './block-media-thumbs';
import { blockSummary } from './block-summary';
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
  const summary = blockSummary(block, media);
  const mediaTotal =
    block.kind === 'media' || block.kind === 'gallery'
      ? media.filter((row) => row.slot === 'block' && row.block_id === block.id).length
      : 0;

  return (
    <details className="block">
      <summary className="block__head" style={{ cursor: 'pointer', listStyle: 'none' }}>
        <span className="block__kind">{projectsText.sections.blockKinds[block.kind]}</span>
        {mediaTotal > 0 ? (
          <BlockMediaThumbs media={media} blockId={block.id} total={mediaTotal} />
        ) : null}
        <span className="block__sum">{summary}</span>
        <MoveButtons
          onUp={() => onMove(-1)}
          onDown={() => onMove(1)}
          upDisabled={index === 0}
          downDisabled={index === total - 1}
        />
        <button
          type="button"
          className="icon-btn"
          aria-label={adminText.kit.removeRow}
          onClick={(e) => {
            e.preventDefault();
            onRemove();
          }}
        >
          <X size={16} />
        </button>
      </summary>
      <div className="block__body">
        {sections.length > 1 ? (
          <label className="field">
            {projectsText.sections.moveBlockTo}
            <select
              className="select"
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