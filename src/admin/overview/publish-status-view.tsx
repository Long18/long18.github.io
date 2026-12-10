import { adminText } from '../admin-text';
import { StatusBadge, JobSection } from './publish-status-components';

import type { ExtendedPublishUiState, GitHubJob, GitHubStep } from './use-publish-site';

type PublishStatusViewProps = {
  state: ExtendedPublishUiState;
  onReset: () => void;
  getJobStatusText: (job: GitHubJob) => string;
  getStepStatusText: (step: GitHubStep) => string;
  formatTime: (iso: string | null) => string;
  getStepDuration: (step: GitHubStep) => string;
};

export function PublishStatusView({
  state,
  onReset,
  getJobStatusText,
  getStepStatusText,
  formatTime,
  getStepDuration,
}: PublishStatusViewProps) {
  if (state.kind === 'idle') return null;

  const t = adminText.overview;

  if (state.kind === 'error') {
    return (
      <div className="card activity" role="alert">
        <div className="card__head">
          <h3 className="text-red-600 dark:text-red-400">{t.publishError}</h3>
        </div>
        <p className="card__note field__error">{state.message}</p>
        <div className="card__action">
          <button className="btn btn--secondary" type="button" onClick={onReset}>
            {t.dismiss}
          </button>
        </div>
      </div>
    );
  }

  // Only polling and done states have workflowStatus
  const workflowStatus = state.kind === 'polling' || state.kind === 'done' ? state.workflowStatus : { run: null, jobs: [], polledAt: '' };
  const { run, jobs, polledAt } = workflowStatus;

  const isPolling = state.kind === 'polling';
  const isDone = state.kind === 'done';

  let overallStatus: 'idle' | 'running' | 'success' | 'failure' | 'warning' = 'idle';
  let overallText: string =
    state.kind === 'pending' ? t.publishPending : isPolling ? t.publishQueued : t.publishPending;

  if (run) {
    if (run.status === 'queued') {
      overallStatus = 'running';
      overallText = t.publishQueued;
    } else if (run.status === 'in_progress') {
      overallStatus = 'running';
      overallText = t.publishRunning;
    } else if (run.conclusion === 'success') {
      overallStatus = 'success';
      overallText = t.publishSuccess;
    } else if (run.conclusion === 'failure') {
      overallStatus = 'failure';
      overallText = t.publishFailed;
    } else if (run.conclusion === 'cancelled') {
      overallStatus = 'warning';
      overallText = t.publishCancelled;
    } else {
      overallStatus = 'warning';
      overallText = run.conclusion ?? t.publishPending;
    }
  } else if (isPolling) {
    overallStatus = 'running';
    overallText = t.publishQueued;
  } else if (isDone) {
    overallStatus = 'running';
    overallText = t.polling;
  }

  return (
    <div className="card activity">
      <div className="card__head">
        <div>
          <h3 className="flex items-center gap-2">
            {t.workflowStatus}
            <StatusBadge text={overallText} variant={overallStatus} />
          </h3>
          {run && (
            <p className="muted card__sub">
              {t.workflowRun(run.run_number)}
              {' · '}
              {t.lastPolled(formatTime(polledAt))}
            </p>
          )}
        </div>
        {isPolling && (
          <span className="inline-flex items-center gap-1 text-sm text-blue-600 dark:text-blue-400 animate-pulse">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
            </span>
            {t.polling}
          </span>
        )}
      </div>

      {run && (
        <div className="space-y-2">
          {jobs.length === 0 ? (
            <p className="muted card__note text-center py-4">{t.noJobsYet}</p>
          ) : (
            jobs.map((job: GitHubJob) => (
              <JobSection
                key={job.id}
                job={job}
                getJobStatusText={getJobStatusText}
                getStepStatusText={getStepStatusText}
                formatTime={formatTime}
                getStepDuration={getStepDuration}
              />
            ))
          )}
        </div>
      )}

      {!run && isPolling && (
        <p className="muted card__note text-center py-4">{t.waitingForWorkflow}</p>
      )}

      {(isDone || isPolling) && (
        <div className="card__action flex gap-2">
          {isPolling && (
            <button
              className="btn btn--secondary"
              type="button"
              onClick={onReset}
            >
              {t.stopPolling}
            </button>
          )}
          {isDone && (
            <button className="btn btn--secondary" type="button" onClick={onReset}>
              {t.dismiss}
            </button>
          )}
          {run && (
            <a
              href={run.html_url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn--ghost"
            >
              {t.viewOnGitHub}
            </a>
          )}
        </div>
      )}
    </div>
  );
}