import type { EducationRow } from '../../content/schema';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';

import { AboutViBadge } from './about-vi-badge';
import { formatAboutDateRange } from './format-about-dates';
import { aboutText } from './about-text';

const columns: TableColumn<EducationRow>[] = [
  {
    id: 'school',
    label: aboutText.school,
    getValue: (row) => row.school,
    render: (row) => <b>{row.school}</b>,
  },
  {
    id: 'degree',
    label: aboutText.degree,
    getValue: (row) => row.degree.en,
  },
  {
    id: 'dates',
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
    render: (row) => <AboutViBadge texts={[row.degree, row.note]} />,
  },
];

type EducationListViewProps = {
  rows: EducationRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function EducationListView({ rows, selectedId, onSelect }: EducationListViewProps) {
  return (
    <ResourceTable
      rows={rows}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      title={aboutText.entries(rows.length)}
      searchPlaceholder={aboutText.searchEntries}
    />
  );
}
