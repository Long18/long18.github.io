import type { TableColumn } from '../../kit/resource-table';
import { ResourceTable } from '../../kit/resource-table';
import { formatDateTime } from '../enhanced-data';

import { type JourneySessionRow, shortId, startedCell } from './journeys-logic';
import { journeysText as t } from './journeys-text';
import './journeys-kv.css';

type JourneysListViewProps = {
  rows: JourneySessionRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  narrowedByFilter?: boolean;
};

const columns: TableColumn<JourneySessionRow>[] = [
  {
    id: 'visitor',
    label: t.visitor,
    getValue: (row) => `${row.visitor_id} ${row.visitorName}`,
    render: (row) => (
      <span className="cell-2">
        <b>{row.visitorName}</b>
        <span className="muted">
          <code title={row.visitor_id}>{shortId(row.visitor_id)}</code> · {row.user_id ? t.signedIn : t.anonymous}
        </span>
      </span>
    ),
  },
  { id: 'source', label: t.source, getValue: (row) => row.source },
  { id: 'campaign', label: t.campaign, getValue: (row) => row.campaign },
  { id: 'pages', label: t.pages, className: 'num', getValue: (row) => String(row.pages) },
  { id: 'events', label: t.events, className: 'num', getValue: (row) => String(row.events) },
  { id: 'device', label: t.device, getValue: (row) => row.device_type || t.unknown },
  {
    id: 'started',
    label: t.started,
    // ISO strings sort in time order.
    getValue: (row) => row.started_at,
    render: (row) => (
      <time className="muted" dateTime={row.started_at} title={formatDateTime(row.started_at)}>
        {startedCell(row.started_at)}
      </time>
    ),
  },
];

/** Row click (or Enter) opens the session detail; the visitor timeline link lives there. */
export function JourneysListView({ rows, selectedId, onSelect, narrowedByFilter }: JourneysListViewProps) {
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
