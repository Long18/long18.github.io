import type { ProjectBlockRow, ProjectSectionRow } from '../../content/schema';

import type { BaseRecord } from '@refinedev/core';

import {
  persistPageRows,
  type PageRowsDraft,
  type PageRowsSaveOps,
  type PersistPageRowsResult,
} from './page-rows-save';

export type { PageRowsDraft } from './page-rows-save';

type MutateValues = (args: { resource: string; values: BaseRecord }) => Promise<unknown>;
type MutateId = (args: { resource: string; id: string; values?: BaseRecord }) => Promise<unknown>;
type MutateDelete = (args: { resource: string; id: string }) => Promise<unknown>;

export type PageRowsRefineMutations = {
  create: MutateValues;
  update: MutateId;
  deleteOne: MutateDelete;
};

export function pageRowsRefineOps(mut: PageRowsRefineMutations): PageRowsSaveOps {
  return {
    createSection: async (row: ProjectSectionRow) => {
      await mut.create({ resource: 'project_section', values: row });
    },
    updateSection: async (row: ProjectSectionRow) => {
      await mut.update({ resource: 'project_section', id: row.id, values: row });
    },
    deleteSection: async (id: string) => {
      await mut.deleteOne({ resource: 'project_section', id });
    },
    createBlock: async (row: ProjectBlockRow) => {
      await mut.create({ resource: 'project_block', values: row });
    },
    updateBlock: async (row: ProjectBlockRow) => {
      await mut.update({ resource: 'project_block', id: row.id, values: row });
    },
    deleteBlock: async (id: string) => {
      await mut.deleteOne({ resource: 'project_block', id });
    },
  };
}

export async function savePageRowsWithRefine(
  saved: PageRowsDraft,
  draft: PageRowsDraft,
  mut: PageRowsRefineMutations,
): Promise<PersistPageRowsResult> {
  return persistPageRows(saved, draft, pageRowsRefineOps(mut));
}