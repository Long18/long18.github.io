import type { LiveLogEvent } from '../enhanced-types';
import { formatDateTime, formatRelativeTime, getEventDisplayName, getUserStateBadge } from '../enhanced-data';

import { liveLogText as t } from './live-log-text';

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
      <tbody>
        {events.map((event) => {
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
              <td className="live-log__mono" title={formatDateTime(event.occurredAt)}>
                {formatRelativeTime(event.occurredAt)}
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
    </table>
  );
}
