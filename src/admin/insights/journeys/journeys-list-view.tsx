import type { TableColumn } from '../../kit/resource-table';
import { ResourceTable } from '../../kit/resource-table';

import { type JourneySessionRow, startedCell } from './journeys-logic';
import { journeysText as t } from './journeys-text';

type JourneysListViewProps = {
  rows: JourneySessionRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  narrowedByFilter?: boolean;
};

export function JourneysListView({ rows, selectedId, onSelect, narrowedByFilter }: JourneysListViewProps) {
  const columns: TableColumn<JourneySessionRow>[] = [
    {
      id: 'visitor',
      label: t.visitor,
      getValue: (row) => row.visitorName,
      render: (row) => <b>{row.visitorName}</b>,
    },
    { id: 'source', label: t.source, getValue: (row) => row.source },
    { id: 'campaign', label: t.campaign, getValue: (row) => row.campaign },
    {
      id: 'pages',
      label: t.pages,
      className: 'num',
      getValue: (row) => String(row.pages),
    },
    {
      id: 'events',
      label: t.events,
      className: 'num',
      getValue: (row) => String(row.events),
    },
    {
      id: 'device',
      label: t.device,
      sortable: false,
      getValue: (row) => row.device_type,
      render: (row) => <span className="badge">{row.device_type}</span>,
    },
    {
      id: 'started',
      label: t.started,
      sortable: false,
      getValue: (row) => row.started_at,
      render: (row) => <span className="muted">{startedCell(row.started_at)}</span>,
    },
  ];

  return (
    <ResourceTable
      rows={rows}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      title={t.recentSessions}
      searchPlaceholder={t.searchSessions}
      narrowedByFilter={narrowedByFilter}
    />
  );
}