import { Link } from 'react-router';

import type { ComingSoonItem } from './coming-soon';
import { ComingSoonView } from './coming-soon-view';
import type { EditedSinceRow } from './edited-since';
import { OverviewCountsView } from './overview-counts-view';
import type { OverviewCounts } from './overview-counts';
import { PublishSiteView } from './publish-site-view';
import { overviewText } from './overview-text';

type OverviewContentViewProps = {
  loading: boolean;
  error: boolean;
  counts: OverviewCounts;
  comingSoon: ComingSoonItem[];
  lastBuildIso: string | null;
  editedSince: EditedSinceRow[];
  publishBusy: boolean;
  publishError?: string;
  onPublish: () => void;
};

export function OverviewContentView({
  loading,
  error,
  counts,
  comingSoon,
  lastBuildIso,
  editedSince,
  publishBusy,
  publishError,
  onPublish,
}: OverviewContentViewProps) {
  if (loading) {
    return <p className="muted">{overviewText.loading}</p>;
  }
  if (error) {
    return (
      <p className="muted" role="alert">
        {overviewText.loadError}
      </p>
    );
  }

  return (
    <>
      <header className="adm-top">
        <div>
          <h1>{overviewText.pageTitle}</h1>
          <p>{overviewText.pageIntro}</p>
        </div>
        <div className="adm-actions">
          <a className="btn" href="/" target="_blank" rel="noopener">
            {overviewText.viewSite}
          </a>
          <button
            className="btn btn--primary"
            type="button"
            disabled={publishBusy}
            onClick={onPublish}
          >
            {publishBusy ? overviewText.publishPending : overviewText.publishButton}
          </button>
        </div>
      </header>
      <header className="adm-subhead">
        <h2>{overviewText.contentHeading}</h2>
        <Link className="card__link" to="/admin/projects">
          {overviewText.allProjects}
        </Link>
      </header>
      <OverviewCountsView counts={counts} />
      <div className="overview-row">
        <ComingSoonView items={comingSoon} />
        <PublishSiteView
          lastBuildIso={lastBuildIso}
          editedSince={editedSince}
          busy={publishBusy}
          errorMessage={publishError}
          onPublish={onPublish}
        />
      </div>
    </>
  );
}