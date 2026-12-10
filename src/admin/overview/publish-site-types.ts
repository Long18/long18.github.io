export type GitHubStep = {
  name: string;
  status: 'queued' | 'in_progress' | 'completed';
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required' | null;
  number: number;
  started_at: string | null;
  completed_at: string | null;
};

export type GitHubJob = {
  id: number;
  run_id: number;
  name: string;
  status: 'queued' | 'in_progress' | 'completed';
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required' | null;
  started_at: string | null;
  completed_at: string | null;
  steps: GitHubStep[];
  html_url: string;
};

export type GitHubRun = {
  id: number;
  name: string;
  head_branch: string;
  head_sha: string;
  run_number: number;
  event: string;
  status: 'queued' | 'in_progress' | 'completed';
  conclusion: 'success' | 'failure' | 'neutral' | 'cancelled' | 'skipped' | 'timed_out' | 'action_required' | null;
  created_at: string;
  updated_at: string;
  html_url: string;
  jobs_url: string;
  run_started_at: string | null;
  display_title?: string;
};

export type WorkflowStatus = {
  run: GitHubRun | null;
  jobs: GitHubJob[];
  /** Latest Pages runs; absent from functions deployed before it existed. */
  recent?: GitHubRun[];
  polledAt: string;
};

export type ExtendedPublishUiState =
  | { kind: 'idle' }
  | { kind: 'pending'; requestedAt: string }
  | { kind: 'polling'; requestedAt: string; workflowStatus: WorkflowStatus }
  | { kind: 'done'; requestedAt: string; workflowStatus: WorkflowStatus }
  | { kind: 'error'; message: string };

type StoredState =
  | { kind: 'idle' }
  | { kind: 'pending'; requestedAt: string }
  | { kind: 'polling'; requestedAt: string; runId: number }
  | { kind: 'done'; requestedAt: string; runId: number; conclusion: string }
  | { kind: 'error'; message: string };

const STORAGE_KEY = 'long18-publish-state';

function readStoredState(): StoredState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.kind) return null;
    return parsed as StoredState;
  } catch {
    return null;
  }
}

function writeStoredState(state: StoredState | null) {
  try {
    if (state) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function clearStoredState() {
  writeStoredState(null);
}

export function formatTime(iso: string | null): string {
  if (!iso) return '—';
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  } catch {
    return iso;
  }
}

export function getStepDuration(step: GitHubStep): string {
  if (!step.started_at || !step.completed_at) return '';
  const start = new Date(step.started_at).getTime();
  const end = new Date(step.completed_at).getTime();
  const diff = Math.max(0, end - start);
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const rem = seconds % 60;
  return rem > 0 ? `${minutes}m ${rem}s` : `${minutes}m`;
}

export function getJobStatusText(job: GitHubJob): string {
  if (job.status === 'queued') return 'Queued';
  if (job.status === 'in_progress') return 'Running';
  if (job.conclusion === 'success') return 'Passed';
  if (job.conclusion === 'failure') return 'Failed';
  if (job.conclusion === 'cancelled') return 'Cancelled';
  if (job.conclusion === 'skipped') return 'Skipped';
  return job.conclusion ?? 'Unknown';
}

export function getStepStatusText(step: GitHubStep): string {
  if (step.status === 'queued') return 'Queued';
  if (step.status === 'in_progress') return 'Running';
  if (step.conclusion === 'success') return 'Passed';
  if (step.conclusion === 'failure') return 'Failed';
  if (step.conclusion === 'cancelled') return 'Cancelled';
  if (step.conclusion === 'skipped') return 'Skipped';
  return step.conclusion ?? 'Unknown';
}

export { readStoredState, writeStoredState, clearStoredState, type StoredState };