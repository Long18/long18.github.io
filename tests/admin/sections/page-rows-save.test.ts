import { describe, expect, it } from 'vitest';

import type { ProjectBlockRow, ProjectSectionRow } from '../../../src/content/schema';
import { persistPageRows, type PageRowsSaveOps } from '../../../src/admin/sections/page-rows-save';

const section = (over: Partial<ProjectSectionRow> = {}): ProjectSectionRow => ({
  id: over.id ?? 's1',
  project_id: 'p1',
  slug: 'overview',
  title: { en: 'Overview', vi: '' },
  sort: 1,
  ...over,
});

const block = (over: Partial<ProjectBlockRow> = {}): ProjectBlockRow => ({
  id: over.id ?? 'b1',
  section_id: over.section_id ?? 's1',
  kind: 'text',
  heading: null,
  body: { en: 'Hi', vi: '' },
  items: [],
  width: null,
  arrangement: null,
  motion: null,
  sort: 1,
  ...over,
});

function collectOps() {
  const calls = {
    createSection: [] as ProjectSectionRow[],
    updateSection: [] as ProjectSectionRow[],
    deleteSection: [] as string[],
    createBlock: [] as ProjectBlockRow[],
    updateBlock: [] as ProjectBlockRow[],
    deleteBlock: [] as string[],
  };
  const ops: PageRowsSaveOps = {
    createSection: async (row) => {
      calls.createSection.push(row);
    },
    updateSection: async (row) => {
      calls.updateSection.push(row);
    },
    deleteSection: async (id) => {
      calls.deleteSection.push(id);
    },
    createBlock: async (row) => {
      calls.createBlock.push(row);
    },
    updateBlock: async (row) => {
      calls.updateBlock.push(row);
    },
    deleteBlock: async (id) => {
      calls.deleteBlock.push(id);
    },
  };
  return { calls, ops };
}

describe('persistPageRows', () => {
  it('creates new draft sections and maps block section ids', async () => {
    const { calls, ops } = collectOps();
    const saved = { sections: [] as ProjectSectionRow[], blocks: [] as ProjectBlockRow[] };
    const draftSection = section({ id: 'draft-s1' });
    const draftBlock = block({ id: 'draft-b1', section_id: 'draft-s1' });
    await persistPageRows(saved, { sections: [draftSection], blocks: [draftBlock] }, ops);
    expect(calls.createSection).toHaveLength(1);
    expect(calls.createSection[0]?.id).not.toMatch(/^draft-/);
    expect(calls.createBlock).toHaveLength(1);
    expect(calls.createBlock[0]?.section_id).toBe(calls.createSection[0]?.id);
  });

  it('deletes removed blocks and sections', async () => {
    const { calls, ops } = collectOps();
    const saved = {
      sections: [section()],
      blocks: [block()],
    };
    await persistPageRows(saved, { sections: [], blocks: [] }, ops);
    expect(calls.deleteBlock).toEqual(['b1']);
    expect(calls.deleteSection).toEqual(['s1']);
  });
});