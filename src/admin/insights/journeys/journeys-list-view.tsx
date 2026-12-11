import { useMemo, type ReactNode } from 'react';

import type { TableColumn } from '../../kit/resource-table';
import { ResourceTable } from '../../kit/resource-table';
import { PersonAvatar } from '../../../panels/visitor/person-avatar';
import { formatDateTime } from '../enhanced-data';

import { shortId, startedCell } from './journeys-logic';
import { journeysText as t } from './journeys-text';
import { JourneysVisitorSessions } from './journeys-visitor-sessions';
import { VisitStrip } from './visit-strip';
import { VisitorChips } from './visitor-chips';
import type { VisitorSessions } from './visitor-group-logic';
import { VisitorLastSeen } from './visitor-last-seen';
import { visitorRowText as vt } from './visitor-row-text';
import './journeys-kv.css';
import './journeys-list.css';

const WINDOW_MS = 30 * 86_400_000;

type JourneysListViewProps = {
  groups: VisitorSessions[];
  /** Clock for the visit strip, fixed when the list loads. */
  now: number;
  openId: string | null;
  onToggle: (id: string) => void;
  selectedSessionId: string | null;
  onSelectSession: (id: string) => void;
  narrowedByFilter?: boolean;
  /** Filter bar above the table. */
  toolbar?: ReactNode;
};

function visitorColumns(now: number): TableColumn<VisitorSessions>[] {
  return [
    {
      id: 'visitor',
      label: t.visitor,
      getValue: (g) => `${g.id} ${g.who.visitorName} ${g.who.visitorEmail ?? ''} ${g.sources.join(' ')}`,
      render: ({ who, latest, sources }) => (
        <span className="vwho">
          <PersonAvatar
            name={who.visitorName}
            url={who.avatarUrl}
            className={who.user_id ? 'avatar' : 'avatar avatar--anon'}
          />
          <span className="vwho__text">
            {who.user_id ? (
              <b className="vwho__name" title={who.visitorEmail ?? undefined}>
                {who.visitorName}
              </b>
            ) : (
              <b className="vwho__anon">
                {vt.anonymous} · <span className="vwho__id">{shortId(who.visitor_id)}</span>
              </b>
            )}
            <VisitorChips country={latest.country} device={latest.device_type} source={sources.join(', ')} />
          </span>
        </span>
      ),
    },
    {
      id: 'visits',
      label: t.visits,
      className: 'vstrip-cell',
      getValue: (g) => String(g.sessions.length),
      render: (g) => (
        <VisitStrip
          visits={g.sessions.map((s) => ({ id: s.id, at: s.started_at, events: s.events }))}
          now={now}
          windowMs={WINDOW_MS}
          windowLabel={t.stripWindow}
        />
      ),
    },
    {
      id: 'lastSeen',
      label: t.lastSeen,
      // ISO strings sort in time order.
      getValue: ({ latest }) => latest.started_at,
      render: (g) => (
        <VisitorLastSeen
          at={g.latest.started_at}
          label={startedCell(g.latest.started_at)}
          title={formatDateTime(g.latest.started_at)}
          visits={g.sessions.length}
          events={g.events}
        />
      ),
    },
  ];
}

/** One row per visitor; a click opens their sessions under it, and a session opens its detail. */
export function JourneysListView({
  groups,
  now,
  openId,
  onToggle,
  selectedSessionId,
  onSelectSession,
  narrowedByFilter,
  toolbar,
}: JourneysListViewProps) {
  const columns = useMemo(() => visitorColumns(now), [now]);
  return (
    <ResourceTable
      rows={groups}
      columns={columns}
      selectedId={openId}
      onSelect={onToggle}
      title={t.visitors(groups.length)}
      searchPlaceholder={t.searchVisitors}
      narrowedByFilter={narrowedByFilter}
      toolbar={toolbar}
      expandedRow={(g) => (
        <JourneysVisitorSessions sessions={g.sessions} selectedId={selectedSessionId} onSelect={onSelectSession} />
      )}
    />
  );
}
