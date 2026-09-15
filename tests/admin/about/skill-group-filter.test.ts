import { describe, expect, it } from 'vitest';

import type { SkillRow } from '../../../src/content/schema';
import { filterSkillsByGroup } from '../../../src/admin/about/skill-group-filter';

const rows: SkillRow[] = [
  {
    id: '1',
    name: 'TS',
    group: 'language',
    icon: null,
    icon_path: null,
    mark: null,
    featured: false,
    sort: 0,
  },
  {
    id: '2',
    name: 'Unity',
    group: 'engine',
    icon: null,
    icon_path: null,
    mark: null,
    featured: true,
    sort: 1,
  },
];

describe('filterSkillsByGroup', () => {
  it('returns all rows for all', () => {
    expect(filterSkillsByGroup(rows, 'all')).toHaveLength(2);
  });

  it('filters by group', () => {
    expect(filterSkillsByGroup(rows, 'engine').map((r) => r.id)).toEqual(['2']);
  });
});