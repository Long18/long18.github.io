import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';

import type { WorkflowStatus } from './publish-site-types';
import { writeLastBuildRequest } from './last-build-store';
import { readStoredState, writeStoredState } from './publish-site-types';
import type { ExtendedPublishUiState } from './publish-site-types';

const POLL_INTERVAL_MS = 5000;
const MAX_POLL_DURATION_MS = 10 * 60 * 1000; // 10 minutes max polling

type FetchWorkflowStatus = (opts?: {
  after?: string;
  runId?: number;
}) => Promise<WorkflowStatus | null>;

type PollingCallbacks = {
  fetchWorkflowStatus: FetchWorkflowStatus;
  setState: React.Dispatch<React.SetStateAction<ExtendedPublishUiState>>;
};

export function usePolling(callbacks: PollingCallbacks) {
  const { fetchWorkflowStatus, setState } = callbacks;

  const pollTimer = useRef<number | null>(null);
  const pollStartTime = useRef<number>(0);
  const requestedAtRef = useRef<string>('');
  const trackedRunId = useRef<number | null>(null);
  const pollWorkflowRef = useRef<(() => Promise<void>) | null>(null);

  const stopPolling = useCallback(() => {
    if (pollTimer.current != null) {
      window.clearTimeout(pollTimer.current);
      pollTimer.current = null;
    }
  }, []);

  const scheduleNextPoll = useCallback(() => {
    const elapsed = Date.now() - pollStartTime.current;
    if (elapsed >= MAX_POLL_DURATION_MS) {
      stopPolling();
      setState({
        kind: 'error',
        message: 'Workflow polling timed out. Check GitHub Actions for status.',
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
    const after = requestedAtRef.current;
    const status = await fetchWorkflowStatus(
      trackedRunId.current
        ? { runId: trackedRunId.current }
        : { after },
    );

    if (!status?.run) {
      // New dispatch has not appeared yet — keep waiting, do not latch onto an older run.
      setState((prev) => {
        if (prev.kind !== 'polling' && prev.kind !== 'pending') return prev;
        return {
          kind: 'polling',
          requestedAt: prev.requestedAt,
          workflowStatus: status ?? { run: null, jobs: [], polledAt: new Date().toISOString() },
        };
      });
      scheduleNextPoll();
      return;
    }

    trackedRunId.current = status.run.id;
    const isComplete = status.run.status === 'completed' && status.run.conclusion !== null;

    setState((prev) => {
      if (prev.kind !== 'polling' && prev.kind !== 'pending') return prev;
      return {
        kind: isComplete ? 'done' : 'polling',
        requestedAt: prev.requestedAt,
        workflowStatus: status,
      };
    });

    writeStoredState({
      kind: isComplete ? 'done' : 'polling',
      requestedAt: after || status.run.created_at,
      runId: status.run.id,
      conclusion: status.run.conclusion ?? '',
    });

    if (isComplete) {
      stopPolling();
      writeLastBuildRequest(status.run.updated_at || status.run.created_at);
    } else {
      scheduleNextPoll();
    }
  }, [fetchWorkflowStatus, stopPolling, scheduleNextPoll, setState]);

  useLayoutEffect(() => {
    pollWorkflowRef.current = pollWorkflow;
  }, [pollWorkflow]);

  const startPolling = useCallback(
    (requestedAt: string, runId?: number) => {
      stopPolling();
      pollStartTime.current = Date.now();
      requestedAtRef.current = requestedAt;
      trackedRunId.current = runId && runId > 0 ? runId : null;
      setState({
        kind: 'polling',
        requestedAt,
        workflowStatus: { run: null, jobs: [], polledAt: '' },
      });
      writeStoredState({
        kind: 'polling',
        requestedAt,
        runId: trackedRunId.current ?? 0,
      });
      void pollWorkflow();
    },
    [pollWorkflow, setState, stopPolling],
  );

  const hydrateDone = useCallback(
    async (requestedAt: string, runId: number) => {
      const status = await fetchWorkflowStatus({ runId });
      if (!status?.run) {
        setState({
          kind: 'done',
          requestedAt,
          workflowStatus: { run: null, jobs: [], polledAt: new Date().toISOString() },
        });
        return;
      }
      setState({
        kind: 'done',
        requestedAt,
        workflowStatus: status,
      });
    },
    [fetchWorkflowStatus, setState],
  );

  // Resume after refresh: keep polling, or reload the finished run's jobs.
  useEffect(() => {
    const stored = readStoredState();
    if (!stored) return;
    if (stored.kind === 'pending' || stored.kind === 'polling') {
      startPolling(
        stored.requestedAt,
        stored.kind === 'polling' && stored.runId > 0 ? stored.runId : undefined,
      );
      return;
    }
    if (stored.kind === 'done' && stored.runId > 0) {
      void hydrateDone(stored.requestedAt, stored.runId);
    }
  }, [startPolling, hydrateDone]);

  useEffect(() => () => stopPolling(), [stopPolling]);

  return {
    startPolling,
    stopPolling,
  };
}
