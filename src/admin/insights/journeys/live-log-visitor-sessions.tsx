import { getEventDisplayName } from '../enhanced-data';

import { liveLogText as t } from './live-log-text';
import { liveClock } from './live-log-clock';
import type { LiveLogSession } from './visitor-group-logic';

type LiveLogVisitorSessionsProps = {
  sessions: LiveLogSession[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/** One visitor's sessions under their row, each with its events; an event opens its detail. */
export function LiveLogVisitorSessions({ sessions, selectedId, onSelect }: LiveLogVisitorSessionsProps) {
  return (
    <table className="table vgroup__sessions live-log" aria-label={t.sessionsAria}>
      {sessions.map(({ id, latest, events }) => (
        <tbody key={id}>
          <tr className="live-log__session">
            <th colSpan={3} scope="rowgroup">
              {t.sessionLine(
                liveClock(latest.sessionStartedAt),
                latest.sessionLandingPath,
                latest.sessionDeviceType ?? t.unknown,
                events.length,
              )}
            </th>
          </tr>
          {events.map((event) => (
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
              <td className="live-log__mono">
                <time dateTime={event.occurredAt}>{liveClock(event.occurredAt)}</time>
              </td>
              <td>{getEventDisplayName(event.eventName)}</td>
              <td className="live-log__page" title={event.pagePath}>
                {event.pagePath}
              </td>
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  );
}
