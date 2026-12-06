import type { EditedSinceRow } from './edited-since';
import { formatLastBuild } from './overview-time';
import { overviewText } from './overview-text';
import { PublishSiteRow } from './publish-site-row';
import { PublishStatusView } from './publish-status-view';
import type { ExtendedPublishUiState, GitHubJob, GitHubStep } from './use-publish-site';

type PublishSiteViewProps = {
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

export function PublishSiteView({
  lastBuildIso,
  editedSince,
  publishState,
  onPublish,
  onReset,
  getJobStatusText,
  getStepStatusText,
  formatTime,
  getStepDuration,
}: PublishSiteViewProps) {
  const changeCount = editedSince.length;
  const actionLabel =
    changeCount > 0 ? overviewText.publishChanges(changeCount) : overviewText.publishButton;

  const isBusy = publishState.kind === 'pending' || publishState.kind === 'polling';

  return (
    <>
      {/* Card 1: Publish site + edited since list */}
      <section className="card activity">
        <div className="card__head">
          <div>
            <h2>{overviewText.publishTitle}</h2>
            <p className="muted card__sub">
              {lastBuildIso
                ? overviewText.lastBuild(formatLastBuild(lastBuildIso))
                : overviewText.lastBuildUnknown}
            </p>
          </div>
          <span className="badge">{overviewText.hostBadge}</span>
        </div>
        <p className="muted card__note">{overviewText.editedSinceNote}</p>
        <table className="table activity__list">
          <tbody>
            {editedSince.map((row) => (
              <PublishSiteRow key={`${row.kind}-${row.id}`} row={row} />
            ))}
          </tbody>
        </table>
        <div className="card__action">
          <button className="btn btn--primary" type="button" disabled={isBusy} onClick={onPublish}>
            {publishState.kind === 'pending' ? overviewText.publishPending : actionLabel}
          </button>
        </div>
      </section>

      {/* Card 2: Workflow status (chỉ render khi không idle) */}
      <PublishStatusView
        state={publishState}
        onReset={onReset}
        getJobStatusText={getJobStatusText}
        getStepStatusText={getStepStatusText}
        formatTime={formatTime}
        getStepDuration={getStepDuration}
      />
    </>
  );
}