/** The visitor's sessions as a table: the same data the canvas draws, readable by keyboard and screen reader. */
import type { VisitorJourneySession } from '../enhanced-types';
import { formatDateTime } from '../enhanced-data';
import { visitorJourneyText as t } from './visitor-journey-text';

type VisitorJourneySessionsProps = {
  sessions: VisitorJourneySession[];
};

export function VisitorJourneySessions({ sessions }: VisitorJourneySessionsProps) {
  const head = ['#', t.started, t.landing, t.events, t.device, t.locale];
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
              <td data-label={t.device}>{session.deviceType ?? t.none}</td>
              <td data-label={t.locale}>{session.locale ?? t.none}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
