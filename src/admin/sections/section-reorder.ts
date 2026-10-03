import type { ProjectBlockRow, ProjectSectionRow } from '../../content/schema';

type Sortable = { id: string; sort: number };

function ordered<T extends Sortable>(rows: T[]): T[] {
  return [...rows].sort((a, b) => a.sort - b.sort || a.id.localeCompare(b.id));
}

export function swapSortNeighbors<T extends Sortable>(
  rows: T[],
  id: string,
  direction: 'up' | 'down',
): Array<Pick<T, 'id' | 'sort'>> | null {
  const list = ordered(rows);
  const index = list.findIndex((r) => r.id === id);
  if (index < 0) return null;
  const other = direction === 'up' ? index - 1 : index + 1;
  if (other < 0 || other >= list.length) return null;
  const a = list[index]!;
  const b = list[other]!;
  return [
    { id: a.id, sort: b.sort },
    { id: b.id, sort: a.sort },
  ];
}

export function nextSort(rows: Sortable[]): number {
  if (rows.length === 0) return 1;
  return Math.max(...rows.map((r) => r.sort)) + 1;
}

export function blocksForSection(blocks: ProjectBlockRow[], sectionId: string): ProjectBlockRow[] {
  return ordered(blocks.filter((b) => b.section_id === sectionId));
}

export function sectionsForProject(
  sections: ProjectSectionRow[],
  projectId: string,
): ProjectSectionRow[] {
  return ordered(sections.filter((s) => s.project_id === projectId));
}

export function moveBlockBetweenSections(
  blocks: ProjectBlockRow[],
  blockId: string,
  targetSectionId: string,
): ProjectBlockRow[] {
  const targetSort = nextSort(blocks.filter((b) => b.section_id === targetSectionId));
  return blocks.map((b) =>
    b.id === blockId ? { ...b, section_id: targetSectionId, sort: targetSort } : b,
  );
}