import type { ExperienceRow } from '../../content/schema';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';

import { AboutViBadge } from './about-vi-badge';
import { formatAboutDateRange } from './format-about-dates';
import { aboutText } from './about-text';
import { rowsBySort } from './about-sort';

type ExperienceListViewProps = {
  rows: ExperienceRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onMoveRow: (id: string, delta: -1 | 1) => void;
  onDragTo: (ids: string[]) => void;
};

export function ExperienceListView({
  rows,
  selectedId,
  onSelect,
  onMoveRow,
  onDragTo,
}: ExperienceListViewProps) {
  const ordered = rowsBySort(rows);

  const columns: TableColumn<ExperienceRow>[] = [
    {
      id: 'company',
      label: aboutText.company,
      getValue: (row) => row.company,
      render: (row) => <b>{row.company}</b>,
    },
    { id: 'role', label: aboutText.role, getValue: (row) => row.role.en },
    {
      id: 'years',
      label: aboutText.years,
      className: 'num',
      sortable: false,
      getValue: (row) => formatAboutDateRange(row.started_on, row.ended_on),
    },
    {
      id: 'languages',
      label: aboutText.languages,
      sortable: false,
      getValue: () => '',
      render: (row) => <AboutViBadge texts={[row.role, row.summary, ...row.highlights]} />,
    },
  ];

  return (
    <ResourceTable
      rows={ordered}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      title={aboutText.entries(ordered.length)}
      searchPlaceholder={aboutText.searchEntries}
      dragReorder={{ onMoveRow, onDragTo }}
    />
  );
}