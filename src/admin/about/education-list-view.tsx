import type { EducationRow } from '../../content/schema';
import type { TableColumn } from '../kit/resource-table';
import { ResourceTable } from '../kit/resource-table';

import { formatAboutDateRange } from './format-about-dates';
import { aboutText } from './about-text';

const columns: TableColumn<EducationRow>[] = [
  {
    id: 'school',
    label: aboutText.school,
    getValue: (row) => row.school,
  },
  {
    id: 'degree',
    label: aboutText.degree,
    getValue: (row) => row.degree.en,
  },
  {
    id: 'dates',
    label: aboutText.dates,
    sortable: false,
    getValue: (row) => formatAboutDateRange(row.started_on, row.ended_on),
  },
];

type EducationListViewProps = {
  rows: EducationRow[];
  onSelect: (id: string) => void;
  onNew: () => void;
};

export function EducationListView({ rows, onSelect, onNew }: EducationListViewProps) {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <button
          type="button"
          onClick={onNew}
          className="rounded border border-zinc-600 px-3 py-1.5 text-sm text-zinc-200 hover:bg-zinc-900"
        >
          {aboutText.newRecord}
        </button>
      </div>
      <ResourceTable rows={rows} columns={columns} onSelect={onSelect} />
    </div>
  );
}