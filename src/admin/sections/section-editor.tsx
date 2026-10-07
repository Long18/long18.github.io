import { useState } from 'react';
import { X } from 'runeicons-react';

import type {
  ProjectBlockKind,
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectSectionRow,
} from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { Field } from '../projects/project-form-field';
import { I18nTextInput } from '../projects/project-form-i18n-input';
import { projectsText } from '../projects/projects-text';
import { BlockKindMenu } from './block-kind-menu';
import { newBlockRow } from './page-row-defaults';
import { SectionBlockItem } from './section-block-item';
import { blocksForSection, swapSortNeighbors } from './section-reorder';
import { normalizeSectionSlug, slugFromTitleUnlessEdited } from './section-anchor';
import { MoveButtons } from './move-buttons';
import type { PageRowsDraft } from './page-rows-save';

type SectionEditorProps = {
  projectId: string;
  media: ProjectMediaRow[];
  section: ProjectSectionRow;
  index: number;
  total: number;
  draft: PageRowsDraft;
  onDraft: (next: PageRowsDraft) => void;
  onBlockMediaState?: (blockId: string, states: SlotMediaState[]) => void;
  onBlockMediaClear?: (blockId: string) => void;
  mediaDisabled?: boolean;
};

export function SectionEditor({
  projectId,
  media,
  section,
  index,
  total,
  draft,
  onDraft,
  onBlockMediaState,
  onBlockMediaClear,
  mediaDisabled,
}: SectionEditorProps) {
  const [slugEdited, setSlugEdited] = useState(!section.id.startsWith('draft-'));
  const blocks = blocksForSection(draft.blocks, section.id);

  const patchSection = (patch: Partial<ProjectSectionRow>) => {
    onDraft({
      ...draft,
      sections: draft.sections.map((s) => (s.id === section.id ? { ...s, ...patch } : s)),
    });
  };

  const patchBlocks = (nextBlocks: ProjectBlockRow[]) => {
    const others = draft.blocks.filter((b) => b.section_id !== section.id);
    onDraft({ ...draft, blocks: [...others, ...nextBlocks] });
  };

  const removeSection = () => {
    const removed = draft.blocks.filter((b) => b.section_id === section.id);
    for (const b of removed) onBlockMediaClear?.(b.id);
    onDraft({
      sections: draft.sections.filter((s) => s.id !== section.id),
      blocks: draft.blocks.filter((b) => b.section_id !== section.id),
    });
  };

  const moveSection = (direction: 'up' | 'down') => {
    const swap = swapSortNeighbors(draft.sections, section.id, direction);
    if (!swap) return;
    const sortById = new Map(swap.map((s) => [s.id, s.sort]));
    onDraft({
      ...draft,
      sections: draft.sections.map((s) =>
        sortById.has(s.id) ? { ...s, sort: sortById.get(s.id)! } : s,
      ),
    });
  };

  const addBlock = (kind: ProjectBlockKind) => {
    const row = newBlockRow(section.id, kind, blocks);
    patchBlocks([...blocks, row]);
  };

  const onTitleChange = (title: ProjectSectionRow['title']) => {
    const slug = slugFromTitleUnlessEdited(title.en, section.slug, slugEdited);
    patchSection({ title, slug });
  };

  return (
    <section className="section">
      <div className="section__head">
        <span className="section__num">{String(index + 1).padStart(2, '0')}</span>
        <span className="section__title">{section.title.en || projectsText.sections.sectionTitle}</span>
        <span className="section__anchor">{projectsText.sections.anchorHint(section.slug)}</span>
        <MoveButtons
          onUp={() => moveSection('up')}
          onDown={() => moveSection('down')}
          upDisabled={index === 0}
          downDisabled={index === total - 1}
        />
        <button
          type="button"
          className="icon-btn"
          aria-label={projectsText.sections.removeSection}
          onClick={removeSection}
        >
          <X size={16} />
        </button>
      </div>
      <div className="section__body">
      <Field label={projectsText.sections.sectionTitle} required>
        <I18nTextInput value={section.title} onChange={onTitleChange} required />
      </Field>
      <Field label={projectsText.sections.sectionAnchor} required>
        <input
          className="input"
          value={section.slug}
          onChange={(e) => {
            setSlugEdited(true);
            patchSection({ slug: normalizeSectionSlug(e.target.value) });
          }}
        />
      </Field>
      <div className="section__body" style={{ padding: 0 }}>
        {blocks.map((block, blockIndex) => (
          <SectionBlockItem
            key={block.id}
            projectId={projectId}
            media={media}
            block={block}
            index={blockIndex}
            total={blocks.length}
            sections={draft.sections}
            onChange={(next) =>
              patchBlocks(blocks.map((b) => (b.id === block.id ? next : b)))
            }
            onRemove={() => {
              onBlockMediaClear?.(block.id);
              patchBlocks(blocks.filter((b) => b.id !== block.id));
            }}
            onBlockMediaState={(states) => onBlockMediaState?.(block.id, states)}
            mediaDisabled={mediaDisabled}
            onMove={(delta) => {
              const swap = swapSortNeighbors(blocks, block.id, delta === -1 ? 'up' : 'down');
              if (!swap) return;
              const sortById = new Map(swap.map((s) => [s.id, s.sort]));
              patchBlocks(
                blocks.map((b) => (sortById.has(b.id) ? { ...b, sort: sortById.get(b.id)! } : b)),
              );
            }}
            onMoveToSection={(sectionId) => {
              onDraft({
                ...draft,
                blocks: draft.blocks.map((b) =>
                  b.id === block.id ? { ...b, section_id: sectionId } : b,
                ),
              });
            }}
          />
        ))}
      </div>
      <BlockKindMenu onAdd={addBlock} />
      </div>
    </section>
  );
}