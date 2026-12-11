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
  /** Visitor rows ticked for a bulk delete. */
  chosen: Set<string>;
  onChoose: (next: Set<string>) => void;
};

function visitorColumns(now: number, chosen: Set<string>, onChoose: (next: Set<string>) => void): TableColumn<VisitorSessions>[] {
  const toggle = (id: string) => {
    const next = new Set(chosen);
    if (!next.delete(id)) next.add(id);
    onChoose(next);
  };
  return [
    {
      id: 'pick',
      label: ' ',
      sortable: false,
      className: 'jpick',
      getValue: () => '',
      render: (g) => (
        <input
          type="checkbox"
          aria-label={t.bulk.pick(g.who.user_id ? g.who.visitorName : `${vt.anonymous} ${shortId(g.who.visitor_id)}`)}
          checked={chosen.has(g.id)}
          // The row opens on click and Enter; the box only ticks.
          onClick={(e) => e.stopPropagation()}
          onKeyDown={(e) => e.stopPropagation()}
          onChange={() => toggle(g.id)}
        />
      ),
    },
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
  chosen,
  onChoose,
}: JourneysListViewProps) {
  const columns = useMemo(() => visitorColumns(now, chosen, onChoose), [now, chosen, onChoose]);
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
