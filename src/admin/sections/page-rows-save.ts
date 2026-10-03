import type { ProjectBlockRow, ProjectSectionRow } from '../../content/schema';

export type PageRowsDraft = {
  sections: ProjectSectionRow[];
  blocks: ProjectBlockRow[];
};

function isDraftId(id: string): boolean {
  return id.startsWith('draft-');
}

function rowChanged<T extends Record<string, unknown>>(a: T, b: T, keys: (keyof T)[]): boolean {
  return keys.some((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k]));
}

const sectionKeys: (keyof ProjectSectionRow)[] = ['slug', 'title', 'sort'];
const blockKeys: (keyof ProjectBlockRow)[] = [
  'section_id',
  'kind',
  'heading',
  'body',
  'items',
  'width',
  'arrangement',
  'motion',
  'sort',
];

export type PersistPageRowsResult = {
  sectionIdByDraft: Map<string, string>;
  blockIdByDraft: Map<string, string>;
};

export type PageRowsSaveOps = {
  createSection: (row: ProjectSectionRow) => Promise<void>;
  updateSection: (row: ProjectSectionRow) => Promise<void>;
  deleteSection: (id: string) => Promise<void>;
  createBlock: (row: ProjectBlockRow) => Promise<void>;
  updateBlock: (row: ProjectBlockRow) => Promise<void>;
  deleteBlock: (id: string) => Promise<void>;
};

export async function persistPageRows(
  saved: PageRowsDraft,
  draft: PageRowsDraft,
  ops: PageRowsSaveOps,
): Promise<PersistPageRowsResult> {
  const draftSectionIds = new Set(draft.sections.map((s) => s.id));
  const draftBlockIds = new Set(draft.blocks.map((b) => b.id));
  const deletedBlocks = new Set<string>();

  for (const section of saved.sections) {
    if (!draftSectionIds.has(section.id)) {
      for (const block of saved.blocks.filter((b) => b.section_id === section.id)) {
        if (!deletedBlocks.has(block.id)) {
          deletedBlocks.add(block.id);
          await ops.deleteBlock(block.id);
        }
      }
      await ops.deleteSection(section.id);
    }
  }

  for (const block of saved.blocks) {
    if (!draftBlockIds.has(block.id) && !deletedBlocks.has(block.id)) {
      await ops.deleteBlock(block.id);
    }
  }

  const sectionIdByDraft = new Map<string, string>();
  const blockIdByDraft = new Map<string, string>();

  for (const section of draft.sections) {
    const savedRow = saved.sections.find((s) => s.id === section.id);
    if (isDraftId(section.id)) {
      const id = crypto.randomUUID();
      sectionIdByDraft.set(section.id, id);
      await ops.createSection({ ...section, id });
      continue;
    }
    if (savedRow && rowChanged(savedRow, section, sectionKeys)) {
      await ops.updateSection(section);
    }
    sectionIdByDraft.set(section.id, section.id);
  }

  const resolveSectionId = (id: string) => sectionIdByDraft.get(id) ?? id;

  for (const block of draft.blocks) {
    const normalized: ProjectBlockRow = {
      ...block,
      section_id: resolveSectionId(block.section_id),
    };
    const savedRow = saved.blocks.find((b) => b.id === block.id);
    if (isDraftId(block.id)) {
      const id = crypto.randomUUID();
      blockIdByDraft.set(block.id, id);
      await ops.createBlock({ ...normalized, id });
      continue;
    }
    blockIdByDraft.set(block.id, block.id);
    if (!savedRow) {
      await ops.createBlock(normalized);
      continue;
    }
    if (rowChanged(savedRow, normalized, blockKeys)) {
      await ops.updateBlock(normalized);
    }
  }

  return { sectionIdByDraft, blockIdByDraft };
}