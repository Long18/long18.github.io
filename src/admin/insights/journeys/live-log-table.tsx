import type { LiveLogEvent } from '../enhanced-types';
import { formatRelativeTime, getEventDisplayName, getUserStateBadge } from '../enhanced-data';

import { liveLogText as t } from './live-log-text';
import { daysAgo } from './visitor-story-logic';

const COLUMNS = 6;

function dayLabel(iso: string): string {
  const ago = daysAgo(iso);
  if (ago === 0) return t.today;
  if (ago === 1) return t.yesterday;
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

/** Consecutive events under one day heading; the log arrives newest first. */
function groupByDay(events: LiveLogEvent[]): { day: string; rows: LiveLogEvent[] }[] {
  const groups: { day: string; rows: LiveLogEvent[] }[] = [];
  for (const event of events) {
    const day = dayLabel(event.occurredAt);
    const last = groups[groups.length - 1];
    if (last && last.day === day) last.rows.push(event);
    else groups.push({ day, rows: [event] });
  }
  return groups;
}

const clock = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });

type LiveLogTableProps = {
  events: LiveLogEvent[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

export function LiveLogTable({ events, selectedId, onSelect }: LiveLogTableProps) {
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
          <th>{t.colTime}</th>
          <th>{t.colEvent}</th>
          <th>{t.colPage}</th>
          <th>{t.colVisitor}</th>
          <th>{t.colState}</th>
          <th>{t.colSource}</th>
        </tr>
      </thead>
      {groupByDay(events).map(({ day, rows }) => (
        <tbody key={rows[0].id}>
          <tr className="live-log__day">
            <th colSpan={COLUMNS} scope="rowgroup">
              {day}
            </th>
          </tr>
          {rows.map((event) => {
            const state = getUserStateBadge(event.userId ? 'authenticated' : 'anonymous');
            return (
              <tr
                key={event.id}
                data-row-link=""
                tabIndex={0}
                aria-selected={event.id === selectedId}
                onClick={() => onSelect(event.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') onSelect(event.id);
                }}
              >
                <td className="live-log__mono" title={formatRelativeTime(event.occurredAt)}>
                  <time dateTime={event.occurredAt}>{clock(event.occurredAt)}</time>
                </td>
                <td>
                  <b>{getEventDisplayName(event.eventName)}</b>
                </td>
                <td className="live-log__page" data-label={t.colPage} title={event.pagePath}>
                  {event.pagePath}
                </td>
                <td className="live-log__mono" data-label={t.colVisitor} title={event.visitorId}>
                  {event.visitorId.slice(0, 8)}
                </td>
                <td>
                  <span className={state.className}>{state.label}</span>
                </td>
                <td data-label={t.colSource}>
                  {event.attributionSource
                    ? [event.attributionSource, event.attributionMedium].filter(Boolean).join(' / ')
                    : t.direct}
                </td>
              </tr>
            );
          })}
        </tbody>
      ))}
    </table>
  );
}
