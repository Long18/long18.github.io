/** The live log's event table. */
import type { LiveLogEvent } from '../enhanced-types';
import { formatDateTime, formatRelativeTime, getEventDisplayName } from '../enhanced-data';

export function LiveLogTable({ events, onRowClick }: { events: LiveLogEvent[]; onRowClick: (event: LiveLogEvent) => void }) {
  return (
    <div className="live-log-table-container">
      <table className="live-log-table">
        <thead>
          <tr>
            <th>Time</th>
            <th>Event</th>
            <th>Page</th>
            <th>Visitor</th>
            <th>State</th>
            <th>Source</th>
          </tr>
        </thead>
        <tbody>
          {events.map((event, index) => (
            <tr
              key={event.id}
              onClick={() => onRowClick(event)}
              className={index === 0 ? 'newest' : ''}
              data-user-state={event.userId ? 'authenticated' : 'anonymous'}
            >
              <td className="col-time" title={formatDateTime(event.occurredAt)}>
                {formatRelativeTime(event.occurredAt)}
              </td>
              <td className="col-event">
                <span className="event-name">{getEventDisplayName(event.eventName)}</span>
              </td>
              <td className="col-page" title={event.pagePath}>
                {event.pagePath}
              </td>
              <td className="col-visitor">
                <span className="visitor-id">{event.visitorId.slice(0, 8)}…</span>
                {event.userId && <span className="user-id" title={event.userId}>👤 {event.userId.slice(0, 8)}…</span>}
              </td>
              <td className="col-state">
                <span className={`state-badge ${event.userId ? 'authenticated' : 'anonymous'}`}>
                  {event.userId ? '👤 Auth' : '👻 Anon'}
                </span>
              </td>
              <td className="col-source">
                {event.attributionSource ? (
                  <>
                    <span className="source-badge">{event.attributionSource}</span>
                    {event.attributionMedium && <span className="medium-badge">{event.attributionMedium}</span>}
                  </>
                ) : (
                  <span className="direct-badge">Direct</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {events.length === 0 && (
        <div className="live-log-empty">No events in this time range</div>
      )}
    </div>
  );
}
