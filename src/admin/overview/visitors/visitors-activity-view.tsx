import { Link } from 'react-router';

import { PersonAvatar } from '../../../panels/visitor/person-avatar';
import { formatRelativeTime } from '../overview-time';
import type { ActivityRow } from './visitors-sessions';
import { visitorsText as t } from './visitors-text';

/** Overview shows the latest few; the full list is Journeys, one click away. */
const ROWS = 6;

type VisitorsActivityViewProps = {
  rows: ActivityRow[];
};

/** Latest sessions; each row opens that visitor's timeline in Insights, as a Journeys session does. */
export function VisitorsActivityView({ rows }: VisitorsActivityViewProps) {
  const latest = rows.slice(0, ROWS);

  return (
    <section className="card activity">
      <div className="card__head">
        <div>
          <h2>{t.activityTitle}</h2>
          <p className="muted card__sub">{t.activitySub}</p>
        </div>
        <Link className="card__link" to="/admin/insights?tab=journeys">
          {t.allJourneys}
        </Link>
      </div>
      <table className="table activity__list">
        <tbody>
          {latest.map((row) => (
            <tr key={row.sessionId}>
              <td>
                <Link className="who" to={`/admin/insights?tab=journey&visitor=${encodeURIComponent(row.visitorId)}`}>
                  <PersonAvatar
                    name={row.displayName}
                    url={row.avatarUrl}
                    className={row.signedIn ? 'avatar avatar--sm' : 'avatar avatar--sm avatar--anon'}
                  />
                  <span className="who__main">
                    <span className="who__name">{row.displayName}</span>
                    <span className="who__line">
                      {t.landedOn} <code>{row.landingPath}</code>
                    </span>
                  </span>
                  <span className="who__meta who__meta--stack">
                    <span>{formatRelativeTime(row.startedAt)}</span>
                    <span className="muted">
                      {row.device} · {row.sessionCount === 1 ? t.sessionOne : t.sessions(row.sessionCount)}
                    </span>
                  </span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
