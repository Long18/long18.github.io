import type { SkillRow } from '../../content/schema';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';

import { SKILL_GROUPS, type SkillGroupFilter } from './skill-group-filter';
import { aboutText } from './about-text';
import { rowsBySort } from './about-sort';

const columns: TableColumn<SkillRow>[] = [
  {
    id: 'icon',
    label: aboutText.icon,
    getValue: (row) => row.icon ?? row.mark ?? '—',
    sortable: false,
  },
  { id: 'name', label: aboutText.name, getValue: (row) => row.name },
  { id: 'group', label: aboutText.group, getValue: (row) => row.group },
  {
    id: 'featured',
    label: aboutText.featured,
    getValue: (row) => (row.featured ? 'Yes' : '—'),
    sortable: false,
  },
  {
    id: 'sort',
    label: aboutText.sort,
    getValue: (row) => String(row.sort),
  },
];

type SkillsListViewProps = {
  rows: SkillRow[];
  groupFilter: SkillGroupFilter;
  onGroupFilter: (group: SkillGroupFilter) => void;
  onSelect: (id: string) => void;
  onNew: () => void;
};

export function SkillsListView({
  rows,
  groupFilter,
  onGroupFilter,
  onSelect,
  onNew,
}: SkillsListViewProps) {
  const ordered = rowsBySort(rows);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <FilterChip
            active={groupFilter === 'all'}
            label={aboutText.groupAll}
            onClick={() => onGroupFilter('all')}
          />
          {SKILL_GROUPS.map((group) => (
            <FilterChip
              key={group}
              active={groupFilter === group}
              label={group}
              onClick={() => onGroupFilter(group)}
            />
          ))}
        </div>
        <button
          type="button"
          onClick={onNew}
          className="rounded border border-zinc-600 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          {aboutText.newRecord}
        </button>
      </div>
      <ResourceTable
        rows={ordered}
        columns={columns}
        onSelect={onSelect}
        searchPlaceholder={aboutText.searchSkills}
      />
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? 'rounded-full bg-amber-500/20 px-3 py-1 text-xs text-amber-200'
          : 'rounded-full border border-zinc-700 px-3 py-1 text-xs text-zinc-400 hover:border-zinc-500'
      }
    >
      {label}
    </button>
  );
}