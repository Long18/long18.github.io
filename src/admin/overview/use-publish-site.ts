import { useCallback, useEffect, useRef, useState } from 'react';

import type { SupabaseClient } from '@supabase/supabase-js';

import { adminText } from '../admin-text';

import { writeLastBuildRequest } from './last-build-store';
import { nextPublishStateFromInvoke } from './publish-site';
import { usePolling } from './publish-polling';
import {
  type ExtendedPublishUiState,
  type GitHubJob,
  type GitHubRun,
  type GitHubStep,
  type WorkflowStatus,
  readStoredState,
  writeStoredState,
  clearStoredState,
  formatTime,
  getStepDuration,
  getJobStatusText,
  getStepStatusText,
} from './publish-site-types';

const FUNCTIONS_URL = import.meta.env.VITE_SUPABASE_URL?.replace('/rest/v1', '') + '/functions/v1';

export type { ExtendedPublishUiState, GitHubJob, GitHubRun, GitHubStep, WorkflowStatus };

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

  const fetchWorkflowStatus = useCallback(async (): Promise<WorkflowStatus | null> => {
    try {
      const session = await client.auth.getSession();
      const accessToken = session.data.session?.access_token;
      if (!accessToken) return null;

      const res = await fetch(`${FUNCTIONS_URL}/publish-workflow/status`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'apikey': import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
          'Content-Type': 'application/json',
        },
      });
      if (!res.ok) return null;
      return (await res.json()) as WorkflowStatus;
    } catch {
      return null;
    }
  }, [client]);

  const [loadedRuns, setLoadedRuns] = useState<GitHubRun[] | null>(null);
  useEffect(() => {
    let live = true;
    void fetchWorkflowStatus().then((status) => {
      if (live) setLoadedRuns(status?.recent ?? []);
    });
    return () => {
      live = false;
    };
  }, [fetchWorkflowStatus]);
  // While a publish is tracked, its polls carry fresher runs than the first load.
  const polled = state.kind === 'polling' || state.kind === 'done' ? state.workflowStatus.recent : undefined;
  const recentRuns = polled?.length ? polled : loadedRuns;

  const stopPolling = useCallback(() => {
    // Implemented in usePolling
  }, []);

  const polling = usePolling({
    fetchWorkflowStatus,
    stopPolling,
    setState,
  });

  const publish = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    polling.stopPolling(); // Stop any existing polling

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
      polling.startPolling(next.requestedAt);
    } else if (next.kind === 'error') {
      setState(next);
      writeStoredState(next);
    }
    // If next.kind === 'pending', we're already in pending state with requestedAt

    inFlight.current = false;
  }, [client, polling]);

  // Helper to reset to idle (e.g., after user acknowledges error)
  const reset = useCallback(() => {
    polling.stopPolling();
    clearStoredState();
    setState({ kind: 'idle' });
  }, [polling]);

  return {
    publishState: state,
    recentRuns,
    publish,
    reset,
    getJobStatusText,
    getStepStatusText,
    formatTime,
    getStepDuration,
  };
}