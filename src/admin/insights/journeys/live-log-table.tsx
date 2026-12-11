import { Fragment } from 'react';

import { PersonAvatar } from '../../../panels/visitor/person-avatar';
import { formatRelativeTime, getEventDisplayName } from '../enhanced-data';
import type { LiveLogEvent } from '../enhanced-types';

import { liveClock } from './live-log-clock';
import { liveLogText as t } from './live-log-text';
import { LiveLogVisitorSessions } from './live-log-visitor-sessions';
import { isLiveNow } from './visit-strip-logic';
import { VisitStrip } from './visit-strip';
import { VisitorChips } from './visitor-chips';
import { groupEventsByVisitor, type LiveLogVisitor } from './visitor-group-logic';
import { VisitorLastSeen } from './visitor-last-seen';
import { visitorRowText as vt } from './visitor-row-text';
import { daysAgo } from './visitor-story-logic';
import './journeys-kv.css';
import './journeys-list.css';

const DAY_MS = 86_400_000;

const COLUMNS = 4;

function dayLabel(iso: string): string {
  const ago = daysAgo(iso);
  if (ago === 0) return t.today;
  if (ago === 1) return t.yesterday;
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Visitors under the day of their latest event; the groups arrive latest activity first. */
function groupByDay(visitors: LiveLogVisitor[]): { day: string; rows: LiveLogVisitor[] }[] {
  const groups: { day: string; rows: LiveLogVisitor[] }[] = [];
  for (const visitor of visitors) {
    const day = dayLabel(visitor.latest.occurredAt);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.rows.push(visitor);
    else groups.push({ day, rows: [visitor] });
  }
  return groups;
}

type LiveLogTableProps = {
  events: LiveLogEvent[];
  /** Ticking clock, for "Live now" and the 24-hour strip. */
  now: number;
  /** The visitor row opened. */
  openId: string | null;
  onToggle: (id: string) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/** One row per visitor; a click opens their sessions and events under it. */
export function LiveLogTable({ events, now, openId, onToggle, selectedId, onSelect }: LiveLogTableProps) {
  if (events.length === 0) {
    return (
      <div className="card__body">
        <p className="muted">{t.empty}</p>
      </div>
    );
  }
  return (
    <table className="table cards live-log" aria-label={t.tableAria}>
      <thead>
        <tr>
          <th>{t.colVisitor}</th>
          <th>{t.colVisits}</th>
          <th>{t.colLastEvent}</th>
          <th>{t.colLastSeen}</th>
        </tr>
      </thead>
      {groupByDay(groupEventsByVisitor(events)).map(({ day, rows }) => (
        <tbody key={rows[0].id}>
          <tr className="live-log__day">
            <th colSpan={COLUMNS} scope="rowgroup">
              {day}
            </th>
          </tr>
          {rows.map((visitor) => {
            const { latest } = visitor;
            const open = visitor.id === openId;
            return (
              <Fragment key={visitor.id}>
                <tr
                  data-row-link=""
                  tabIndex={0}
                  aria-selected={open}
                  aria-expanded={open}
                  onClick={() => onToggle(visitor.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') onToggle(visitor.id);
                  }}
                >
                  <td>
                    <span className="vwho">
                      <PersonAvatar
                        name={latest.visitorId}
                        url={null}
                        className={visitor.userId ? 'avatar' : 'avatar avatar--anon'}
                      />
                      <span className="vwho__text">
                        <b className={visitor.userId ? 'vwho__name' : 'vwho__anon'} title={latest.visitorId}>
                          {visitor.userId ? vt.signedIn : vt.anonymous} ·{' '}
                          <span className="vwho__id">{latest.visitorId.slice(0, 8)}</span>
                        </b>
                        <VisitorChips
                          device={latest.sessionDeviceType}
                          source={
                            latest.attributionSource
                              ? [latest.attributionSource, latest.attributionMedium].filter(Boolean).join(' / ')
                              : t.direct
                          }
                        />
                      </span>
                    </span>
                  </td>
                  <td className="vstrip-cell" data-label={t.colVisits}>
                    <VisitStrip
                      visits={visitor.sessions.map((s) => ({
                        id: s.id,
                        at: s.latest.sessionStartedAt,
                        events: s.events.length,
                      }))}
                      now={now}
                      windowMs={DAY_MS}
                      windowLabel={t.stripWindow}
                      endLabel={vt.now}
                    />
                  </td>
                  <td className="live-log__page" data-label={t.colLastEvent} title={latest.pagePath}>
                    {getEventDisplayName(latest.eventName)} · {latest.pagePath}
                  </td>
                  <td>
                    <VisitorLastSeen
                      at={latest.occurredAt}
                      label={liveClock(latest.occurredAt)}
                      title={formatRelativeTime(latest.occurredAt)}
                      live={isLiveNow(latest.occurredAt, now)}
                      visits={visitor.sessions.length}
                      events={visitor.events}
                    />
                  </td>
                </tr>
                {open ? (
                  <tr className="table__expanded">
                    <td colSpan={COLUMNS}>
                      <LiveLogVisitorSessions sessions={visitor.sessions} selectedId={selectedId} onSelect={onSelect} />
                    </td>
                  </tr>
                ) : null}
              </Fragment>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}
