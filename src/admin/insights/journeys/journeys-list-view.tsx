import { Fragment, type ReactNode } from 'react';

import type { TableColumn } from '../../kit/resource-table';
import { ResourceTable } from '../../kit/resource-table';
import { PersonAvatar } from '../../../panels/visitor/person-avatar';
import { formatDateTime } from '../enhanced-data';

import { type JourneySessionRow, shortId, startedCell } from './journeys-logic';
import { journeysText as t } from './journeys-text';
import './journeys-kv.css';
import './journeys-list.css';

type JourneysListViewProps = {
  rows: JourneySessionRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  narrowedByFilter?: boolean;
  /** Filter bar above the table. */
  toolbar?: ReactNode;
};

const columns: TableColumn<JourneySessionRow>[] = [
  {
    id: 'visitor',
    label: t.visitor,
    getValue: (row) => `${row.visitor_id} ${row.visitorName} ${row.visitorEmail ?? ''}`,
    render: (row) => (
      <span className="who who--inline">
        <PersonAvatar
          name={row.visitorName}
          url={row.avatarUrl}
          className={row.user_id ? 'avatar avatar--sm' : 'avatar avatar--sm avatar--anon'}
        />
        <span className="cell-2">
          <b>{row.visitorName}</b>
          {row.visitorEmail ? <span className="muted">{row.visitorEmail}</span> : null}
          <span className="muted">
            <code title={row.visitor_id}>{shortId(row.visitor_id)}</code> · {row.user_id ? t.signedIn : t.anonymous}
          </span>
        </span>
      </span>
    ),
  },
  {
    id: 'path',
    label: t.path,
    getValue: (row) => row.visited.join(' '),
    render: (row) => (
      <span className="jpath">
        {row.path.pages.map((page, i) => (
          <Fragment key={`${i}${page}`}>
            {i > 0 ? (
              <span className="jpath__sep" aria-hidden="true">
                →
              </span>
            ) : null}
            <span>{page}</span>
          </Fragment>
        ))}
        {row.path.more ? <span className="jpath__more">{t.morePages(row.path.more)}</span> : null}
      </span>
    ),
  },
  { id: 'source', label: t.source, getValue: (row) => row.source },
  {
    id: 'place',
    label: t.place,
    getValue: (row) => `${row.country ?? ''} ${row.city ?? ''} ${row.device_type}`,
    render: (row) => (
      <span className="cell-2">
        <span>{row.country ?? t.unknown}</span>
        <span className="muted">{[row.city, row.device_type].filter(Boolean).join(' · ') || t.unknown}</span>
      </span>
    ),
  },
  { id: 'events', label: t.events, className: 'num', getValue: (row) => String(row.events) },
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
export function JourneysListView({ rows, selectedId, onSelect, narrowedByFilter, toolbar }: JourneysListViewProps) {
  return (
    <ResourceTable
      rows={rows}
      columns={columns}
      selectedId={selectedId}
      onSelect={onSelect}
      title={t.recentSessions}
      searchPlaceholder={t.searchSessions}
      narrowedByFilter={narrowedByFilter}
      toolbar={toolbar}
    />
  );
}
