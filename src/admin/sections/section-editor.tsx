import { useState } from 'react';

import type {
  ProjectBlockKind,
  ProjectBlockRow,
  ProjectMediaRow,
  ProjectSectionRow,
} from '../../content/schema';
import type { SlotMediaState } from '../projects/project-form-media-slot';
import { Field } from '../kit/field';
import { I18nTextInput } from '../kit/i18n-text-input';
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

const inputClass =
  'w-full rounded border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-zinc-100';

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
    <section className="space-y-4 rounded border border-zinc-800 bg-zinc-950/50 p-4">
      <div className="flex flex-wrap items-start gap-3">
        <span className="text-sm text-zinc-500">{String(index + 1).padStart(2, '0')}</span>
        <div className="ml-auto flex items-center gap-2">
          <MoveButtons
            onUp={() => moveSection('up')}
            onDown={() => moveSection('down')}
            upDisabled={index === 0}
            downDisabled={index === total - 1}
          />
          <button
            type="button"
            className="rounded border border-zinc-700 px-2 py-0.5 text-xs"
            onClick={removeSection}
          >
            {projectsText.sections.removeSection}
          </button>
        </div>
      </div>
      <Field label={projectsText.sections.sectionTitle} required>
        <I18nTextInput value={section.title} onChange={onTitleChange} required />
      </Field>
      <Field label={projectsText.sections.sectionAnchor} required>
        <input
          className={inputClass}
          value={section.slug}
          onChange={(e) => {
            setSlugEdited(true);
            patchSection({ slug: normalizeSectionSlug(e.target.value) });
          }}
        />
        <p className="mt-1 text-xs text-zinc-500">
          {projectsText.sections.anchorHint(section.slug)}
        </p>
      </Field>
      <div className="space-y-2">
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
    </section>
  );
}