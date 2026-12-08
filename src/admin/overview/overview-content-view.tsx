import { Link } from 'react-router';

import type { ComingSoonItem } from './coming-soon';
import { ComingSoonView } from './coming-soon-view';
import type { EditedSinceRow } from './edited-since';
import { OverviewCountsView } from './overview-counts-view';
import type { OverviewCounts } from './overview-counts';
import { PublishSiteView } from './publish-site-view';
import { SkeletonRegion } from '../../components/ui/skeleton-region';
import { SkeletonStats } from '../kit/skeleton-stats';
import { SkeletonTable } from '../kit/skeleton-table';
import { overviewText } from './overview-text';
import type { ExtendedPublishUiState, GitHubJob, GitHubStep } from './use-publish-site';

type OverviewContentViewProps = {
  loading: boolean;
  error: boolean;
  counts: OverviewCounts;
  comingSoon: ComingSoonItem[];
  lastBuildIso: string | null;
  editedSince: EditedSinceRow[];
  publishState: ExtendedPublishUiState;
  onPublish: () => void;
  onReset: () => void;
  getJobStatusText: (job: GitHubJob) => string;
  getStepStatusText: (step: GitHubStep) => string;
  formatTime: (iso: string | null) => string;
  getStepDuration: (step: GitHubStep) => string;
};

export function OverviewContentView({
  loading,
  error,
  counts,
  comingSoon,
  lastBuildIso,
  editedSince,
  publishState,
  onPublish,
  onReset,
  getJobStatusText,
  getStepStatusText,
  formatTime,
  getStepDuration,
}: OverviewContentViewProps) {
  if (loading) {
    return (
      <SkeletonRegion label={overviewText.loading}>
        <SkeletonStats />
        <SkeletonTable columns={4} rows={5} />
      </SkeletonRegion>
    );
  }
  if (error) {
    return (
      <p className="muted" role="alert">
        {overviewText.loadError}
      </p>
    );
  }

  const publishBusy = publishState.kind === 'pending' || publishState.kind === 'polling';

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
          publishState={publishState}
          onPublish={onPublish}
          onReset={onReset}
          getJobStatusText={getJobStatusText}
          getStepStatusText={getStepStatusText}
          formatTime={formatTime}
          getStepDuration={getStepDuration}
        />
      </div>
    </>
  );
}