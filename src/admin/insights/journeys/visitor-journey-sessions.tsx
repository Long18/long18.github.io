/** The visitor's sessions as a table: one row per visit with where it came from and what it ran on. */
import type { VisitorJourneySession } from '../enhanced-types';
import { formatDateTime } from '../enhanced-data';
import { visitSource } from './visitor-story-logic';
import { visitorJourneyText as t } from './visitor-journey-text';

type VisitorJourneySessionsProps = {
  sessions: VisitorJourneySession[];
};

export function VisitorJourneySessions({ sessions }: VisitorJourneySessionsProps) {
  const head = ['#', t.started, t.landing, t.events, t.place, t.device, t.browser, t.source];
  return (
    <section className="card">
      <div className="card__head">
        <h2>
          {t.sessions} ({sessions.length})
        </h2>
      </div>
      <table className="table cards">
        <thead>
          <tr>
            {head.map((label) => (
              <th key={label} scope="col">
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sessions.map((session, index) => (
            <tr key={session.id}>
              <td className="num" data-label="#">
                {index + 1}
              </td>
              <td data-label={t.started}>
                <time dateTime={session.startedAt}>{formatDateTime(session.startedAt)}</time>
              </td>
              <td data-label={t.landing}>
                <code>{session.landingPath}</code>
              </td>
              <td className="num" data-label={t.events}>
                {session.eventCount}
              </td>
              <td data-label={t.place}>{[session.city, session.country].filter(Boolean).join(', ') || session.timezone || t.none}</td>
              <td data-label={t.device}>
                {[session.deviceModel, session.deviceType, session.viewport].filter(Boolean).join(' ') || t.none}
              </td>
              <td data-label={t.browser}>{[session.browser, session.os].filter(Boolean).join(' / ') || t.none}</td>
              <td data-label={t.source}>{visitSource(session)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
