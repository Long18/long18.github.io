import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import type { WorkflowStatus } from './publish-site-types';
import { writeLastBuildRequest } from './last-build-store';
import { readStoredState, writeStoredState } from './publish-site-types';
import type { ExtendedPublishUiState } from './publish-site-types';

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_DURATION_MS = 10 * 60 * 1000; // 10 minutes max polling

type PollingCallbacks = {
  fetchWorkflowStatus: () => Promise<WorkflowStatus | null>;
  stopPolling: () => void;
  setState: React.Dispatch<React.SetStateAction<ExtendedPublishUiState>>;
};

export function usePolling(callbacks: PollingCallbacks) {
  const { fetchWorkflowStatus, stopPolling, setState } = callbacks;

  const pollTimer = useRef<number | null>(null);
  const pollStartTime = useRef<number>(0);
  const currentRunId = useRef<number | null>(null);
  const pollWorkflowRef = useRef<(() => Promise<void>) | null>(null);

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
  }, [stopPolling, setState]);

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
  }, [fetchWorkflowStatus, stopPolling, scheduleNextPoll, setState]);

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
  }, [pollWorkflow, setState]);

  // Cleanup on unmount
  useEffect(() => {
    return () => stopPolling();
  }, [stopPolling]);

  // Sync with storage on mount (in case another tab updated it)
  useEffect(() => {
    const handleStorage = () => {
      const stored = readStoredState();
      if (!stored) return;

      setState(() => {
        // Only sync if we're not actively in flight
        // Note: inFlight is not accessible here, but the parent component handles it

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
  }, [startPolling, setState]);

  return {
    startPolling,
    pollWorkflow,
    scheduleNextPoll,
    stopPolling,
  };
}