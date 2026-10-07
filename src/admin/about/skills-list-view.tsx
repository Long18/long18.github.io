import type { SkillRow } from '../../content/schema';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';

import { SKILL_GROUPS, type SkillGroupFilter } from './skill-group-filter';
import { SkillIconGlyph } from './skill-icon-glyph';
import { aboutText } from './about-text';
import { rowsBySort } from './about-sort';

type SkillsListViewProps = {
  rows: SkillRow[];
  title: string;
  selectedId: string | null;
  groupFilter: SkillGroupFilter;
  onGroupFilter: (group: SkillGroupFilter) => void;
  onSelect: (id: string) => void;
  onMoveRow: (id: string, delta: -1 | 1) => void;
  onDragTo: (ids: string[]) => void;
  narrowedByFilter: boolean;
};

export function SkillsListView({
  rows,
  title,
  selectedId,
  groupFilter,
  onGroupFilter,
  onSelect,
  onMoveRow,
  onDragTo,
  narrowedByFilter,
}: SkillsListViewProps) {
  const ordered = rowsBySort(rows);

  const columns: TableColumn<SkillRow>[] = [
    {
      id: 'icon',
      label: aboutText.icon,
      sortable: false,
      getValue: () => '',
      render: (row) => <SkillIconGlyph name={row.name} icon={row.icon} mark={row.mark} />,
    },
    {
      id: 'name',
      label: aboutText.name,
      getValue: (row) => row.name,
      render: (row) => <b>{row.name}</b>,
    },
    { id: 'group', label: aboutText.group, getValue: (row) => aboutText.groups[row.group] },
    {
      id: 'featured',
      label: aboutText.onStage3,
      sortable: false,
      getValue: () => '',
      render: (row) => {
        if (row.group === 'principle' || row.group === 'soft') {
          return <span className="muted">{aboutText.never}</span>;
        }
        return row.featured ? '★' : <span className="muted">—</span>;
      },
    },
  ];

  const filters: Array<{ id: SkillGroupFilter; label: string }> = [
    { id: 'all', label: aboutText.groupAll },
    ...SKILL_GROUPS.map((group) => ({ id: group, label: aboutText.groups[group] })),
  ];

  return (
    <ResourceTable
      rows={ordered}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      title={title}
      searchPlaceholder={aboutText.searchSkills}
      narrowedByFilter={narrowedByFilter}
      dragReorder={{ onMoveRow, onDragTo }}
      toolbar={
        <div className="seg" role="group" aria-label={aboutText.group}>
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={groupFilter === f.id}
              onClick={() => onGroupFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      }
    />
  );
}