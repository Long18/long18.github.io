import { Link } from 'react-router';

import { formatRelativeTime } from '../overview-time';
import { OverviewCompactPager } from '../overview-compact-pager';
import { useCompactPager } from '../use-compact-pager';
import type { ActivityRow } from './visitors-sessions';
import { visitorsText } from './visitors-text';

type VisitorsActivityViewProps = {
  rows: ActivityRow[];
};

export function VisitorsActivityView({ rows }: VisitorsActivityViewProps) {
  const { page, pages, pageItems, setPage } = useCompactPager(rows, 6);

  return (
    <section className="card activity">
      <div className="card__head">
        <div>
          <h2>{visitorsText.activityTitle}</h2>
          <p className="muted card__sub">{visitorsText.activitySub}</p>
        </div>
        <Link className="card__link" to="/admin/insights?tab=journeys">
          {visitorsText.allJourneys}
        </Link>
      </div>
      <table className="table activity__list">
        <tbody>
          {pageItems.map((row) => (
            <tr key={row.sessionId}>
              <td>
                <Link className="who" to="/admin/insights?tab=journeys">
                  <b className="avatar avatar--sm" aria-hidden>
                    {row.avatarLetter}
                  </b>
                  <span className="who__main">
                    <span className="who__name">{row.displayName}</span>
                    <code>{row.landingPath}</code>
                  </span>
                  <span className="who__meta">
                    <span className="muted">{formatRelativeTime(row.startedAt)}</span>
                    <span className="badge">{row.device}</span>
                    <span className="badge">
                      {row.sessionCount === 1
                        ? visitorsText.sessionOne
                        : visitorsText.sessions(row.sessionCount)}
                    </span>
                  </span>
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <OverviewCompactPager
        page={page}
        pages={pages}
        onPage={setPage}
      />
    </section>
  );
}