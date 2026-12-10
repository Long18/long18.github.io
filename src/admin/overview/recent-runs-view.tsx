import { formatRelativeTime } from './overview-time';
import { overviewText } from './overview-text';
import { StatusBadge } from './publish-status-components';
import type { GitHubRun } from './publish-site-types';
import { runEventLabel, runStatus } from './recent-runs';

type RecentRunsViewProps = {
  /** `null` while the first load is in flight. */
  runs: GitHubRun[] | null;
};

export function RecentRunsView({ runs }: RecentRunsViewProps) {
  if (runs === null) return <p className="muted card__note">{overviewText.recentLoading}</p>;
  if (runs.length === 0) return <p className="muted card__note">{overviewText.recentEmpty}</p>;

  return (
    <table className="table activity__list">
      <tbody>
        {runs.map((run) => {
          const status = runStatus(run);
          return (
            <tr key={run.id}>
              <td>
                <div className="who who--run">
                  <span className="who__lead">
                    <StatusBadge text={status.text} variant={status.variant} />
                  </span>
                  <span className="who__main">
                    <span className="who__name">{run.display_title ?? `#${run.run_number}`}</span>
                    <code>{runEventLabel(run.event)}</code>
                  </span>
                  <span className="who__meta">
                    <span className="muted">{formatRelativeTime(run.created_at)}</span>
                    <a className="btn btn--sm" href={run.html_url} target="_blank" rel="noopener noreferrer">
                      {overviewText.viewRun}
                    </a>
                  </span>
                </div>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
