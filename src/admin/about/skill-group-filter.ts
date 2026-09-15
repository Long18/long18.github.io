import type { SkillGroup, SkillRow } from '../../content/schema';

export type SkillGroupFilter = SkillGroup | 'all';

export const SKILL_GROUPS: SkillGroup[] = [
  'language',
  'engine',
  'tool',
  'principle',
  'soft',
];

export function filterSkillsByGroup(
  rows: SkillRow[],
  group: SkillGroupFilter,
): SkillRow[] {
  if (group === 'all') return rows;
  return rows.filter((r) => r.group === group);
}