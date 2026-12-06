import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import { adminText } from '../admin-text';

import { writeLastBuildRequest } from './last-build-store';
import { nextPublishStateFromInvoke } from './publish-site';

const STORAGE_KEY = 'long18-publish-state';
const POLL_INTERVAL_MS = 5000;
const MAX_POLL_DURATION_MS = 10 * 60 * 1000; // 10 minutes max polling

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
};

export type WorkflowStatus = {
  run: GitHubRun | null;
  jobs: GitHubJob[];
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

function readStoredState(): StoredState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    // Validate structure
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

function formatTime(iso: string | null): string {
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

function getStepDuration(step: GitHubStep): string {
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

export function usePublishSite(client: SupabaseClient) {
  const [state, setState] = useState<ExtendedPublishUiState>(() => {
    const stored = readStoredState();
    if (!stored) return { kind: 'idle' };

    switch (stored.kind) {
      case 'idle':
        return { kind: 'idle' };
      case 'pending':
        return { kind: 'pending', requestedAt: stored.requestedAt };
      case 'polling':
        return { kind: 'polling', requestedAt: stored.requestedAt, workflowStatus: { run: null, jobs: [], polledAt: '' } };
      case 'done':
        return { kind: 'done', requestedAt: stored.requestedAt, workflowStatus: { run: null, jobs: [], polledAt: '' } };
      case 'error':
        return { kind: 'error', message: stored.message };
    }
  });

  const inFlight = useRef(false);
  const pollTimer = useRef<number | null>(null);
  const pollStartTime = useRef<number>(0);
  const currentRunId = useRef<number | null>(null);
  const pollWorkflowRef = useRef<(() => Promise<void>) | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimer.current) {
      clearTimeout(pollTimer.current);
      pollTimer.current = null;
    }
  }, []);

  const fetchWorkflowStatus = useCallback(async (): Promise<WorkflowStatus | null> => {
    try {
      const { data, error } = await client.functions.invoke('publish-workflow/status', { method: 'GET' });
      if (error || !data) return null;
      return data as WorkflowStatus;
    } catch {
      return null;
    }
  }, [client]);

  const scheduleNextPoll = useCallback(() => {
    const elapsed = Date.now() - pollStartTime.current;
    if (elapsed >= MAX_POLL_DURATION_MS) {
      stopPolling();
      setState((prev) => {
        if (prev.kind !== 'polling') return prev;
        return {
          kind: 'error',
          message: 'Workflow polling timed out. Check GitHub Actions for status.',
        };
      });
      writeStoredState({
        kind: 'error',
        message: 'Workflow polling timed out. Check GitHub Actions for status.',
      });
      return;
    }
    const fn = pollWorkflowRef.current;
    if (fn) pollTimer.current = window.setTimeout(fn, POLL_INTERVAL_MS);
  }, [stopPolling]);

  const pollWorkflow = useCallback(async () => {
    const status = await fetchWorkflowStatus();
    // Debug: log what GitHub API returns
    console.debug('[pollWorkflow] status:', status?.run ? {
      id: status.run.id,
      status: status.run.status,
      conclusion: status.run.conclusion,
      updated_at: status.run.updated_at,
      jobsCount: status.jobs.length,
    } : 'no run');

    if (!status?.run) {
      // No run found yet, keep polling
      scheduleNextPoll();
      return;
    }

    currentRunId.current = status.run.id;
    // Workflow is complete when status is 'completed' AND conclusion is not null
    // GitHub API: status='completed' + conclusion='success'|'failure'|'cancelled'|...
    const isComplete = status.run.status === 'completed' && status.run.conclusion !== null;

    setState((prev) => {
      if (prev.kind !== 'polling' && prev.kind !== 'pending') return prev;
      return {
        kind: isComplete ? 'done' : 'polling',
        requestedAt: prev.requestedAt,
        workflowStatus: status,
      };
    });

    // Persist polling state
    writeStoredState({
      kind: isComplete ? 'done' : 'polling',
      requestedAt: status.run.created_at,
      runId: status.run.id,
      conclusion: status.run.conclusion ?? '',
    });

    if (isComplete) {
      stopPolling();
      // Also update last build request timestamp
      writeLastBuildRequest(status.run.created_at);
    } else {
      scheduleNextPoll();
    }
  }, [fetchWorkflowStatus, stopPolling, scheduleNextPoll]);

  // Store pollWorkflow in ref after it's defined (useLayoutEffect to avoid render issues)
  useLayoutEffect(() => {
    pollWorkflowRef.current = pollWorkflow;
  }, [pollWorkflow]);

  const startPolling = useCallback((requestedAt: string) => {
    pollStartTime.current = Date.now();
    setState({
      kind: 'polling',
      requestedAt,
      workflowStatus: { run: null, jobs: [], polledAt: '' },
    });
    writeStoredState({ kind: 'polling', requestedAt, runId: 0 });
    pollWorkflow();
  }, [pollWorkflow]);

  const publish = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    stopPolling(); // Stop any existing polling

    const requestedAt = new Date().toISOString();
    setState({ kind: 'pending', requestedAt });
    writeStoredState({ kind: 'pending', requestedAt });

    const { data, error } = await client.functions.invoke('publish-workflow', { method: 'POST' });
    const next = nextPublishStateFromInvoke(
      error,
      data as { requestedAt?: string } | null,
      adminText.overview.publishOwnerOnly,
    );

    if (next.kind === 'done') {
      writeLastBuildRequest(next.requestedAt);
      // Start polling for workflow status
      startPolling(next.requestedAt);
    } else if (next.kind === 'error') {
      setState(next);
      writeStoredState(next);
    }
    // If next.kind === 'pending', we're already in pending state with requestedAt

    inFlight.current = false;
  }, [client, startPolling, stopPolling]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  // Sync with storage on mount (in case another tab updated it)
  useEffect(() => {
    const handleStorage = () => {
      const stored = readStoredState();
      if (!stored) return;

      setState((current) => {
        // Only sync if we're not actively in flight
        if (inFlight.current) return current;

        switch (stored.kind) {
          case 'idle':
            return { kind: 'idle' };
          case 'pending':
            return { kind: 'pending', requestedAt: stored.requestedAt };
          case 'polling':
            // Resume polling if we have a runId
            if (stored.runId && stored.runId > 0) {
              currentRunId.current = stored.runId;
              startPolling(stored.requestedAt);
            }
            return {
              kind: 'polling',
              requestedAt: stored.requestedAt,
              workflowStatus: { run: null, jobs: [], polledAt: '' },
            };
          case 'done':
            return {
              kind: 'done',
              requestedAt: stored.requestedAt,
              workflowStatus: { run: null, jobs: [], polledAt: '' },
            };
          case 'error':
            return { kind: 'error', message: stored.message };
        }
      });
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [startPolling]);

  // Helper to reset to idle (e.g., after user acknowledges error)
  const reset = useCallback(() => {
    stopPolling();
    clearStoredState();
    setState({ kind: 'idle' });
  }, [stopPolling]);

  // Helper to format job/step status for UI
  const getJobStatusText = useCallback((job: GitHubJob): string => {
    if (job.status === 'queued') return 'Queued';
    if (job.status === 'in_progress') return 'Running';
    if (job.conclusion === 'success') return 'Passed';
    if (job.conclusion === 'failure') return 'Failed';
    if (job.conclusion === 'cancelled') return 'Cancelled';
    if (job.conclusion === 'skipped') return 'Skipped';
    return job.conclusion ?? 'Unknown';
  }, []);

  const getStepStatusText = useCallback((step: GitHubStep): string => {
    if (step.status === 'queued') return 'Queued';
    if (step.status === 'in_progress') return 'Running';
    if (step.conclusion === 'success') return 'Passed';
    if (step.conclusion === 'failure') return 'Failed';
    if (step.conclusion === 'cancelled') return 'Cancelled';
    if (step.conclusion === 'skipped') return 'Skipped';
    return step.conclusion ?? 'Unknown';
  }, []);

  return {
    publishState: state,
    publish,
    reset,
    getJobStatusText,
    getStepStatusText,
    formatTime,
    getStepDuration,
  };
}