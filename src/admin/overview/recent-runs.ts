import type { GitHubRun } from './publish-site-types';

export type RunStatus = {
  text: string;
  variant: 'idle' | 'running' | 'success' | 'failure' | 'warning';
};

export function runStatus(run: GitHubRun): RunStatus {
  if (run.status === 'queued') return { text: 'Queued', variant: 'idle' };
  if (run.status === 'in_progress') return { text: 'Running', variant: 'running' };
  if (run.conclusion === 'success') return { text: 'Passed', variant: 'success' };
  if (run.conclusion === 'failure') return { text: 'Failed', variant: 'failure' };
  if (run.conclusion === 'cancelled') return { text: 'Cancelled', variant: 'warning' };
  return { text: run.conclusion ?? 'Unknown', variant: 'idle' };
}

export function runEventLabel(event: string): string {
  return event === 'repository_dispatch' ? 'publish' : event;
}

/** When the live site was last built: the newest passed run, if any. */
export function lastSuccessfulBuild(runs: GitHubRun[]): string | null {
  return runs.find((run) => run.conclusion === 'success')?.updated_at ?? null;
}
