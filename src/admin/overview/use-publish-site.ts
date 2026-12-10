import { useCallback, useEffect, useState } from 'react';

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

  const [inFlight, setInFlight] = useState(false);

  const fetchWorkflowStatus = useCallback(
    async (opts?: { after?: string; runId?: number }): Promise<WorkflowStatus | null> => {
      try {
        const session = await client.auth.getSession();
        const accessToken = session.data.session?.access_token;
        if (!accessToken) return null;

        const url = new URL(`${FUNCTIONS_URL}/publish-workflow/status`);
        if (opts?.runId) url.searchParams.set('run_id', String(opts.runId));
        else if (opts?.after) url.searchParams.set('after', opts.after);

        const res = await fetch(url.toString(), {
          method: 'GET',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            apikey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
            'Content-Type': 'application/json',
          },
        });
        if (!res.ok) return null;
        return (await res.json()) as WorkflowStatus;
      } catch {
        return null;
      }
    },
    [client],
  );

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

  const polled =
    state.kind === 'polling' || state.kind === 'done' ? state.workflowStatus.recent : undefined;
  const recentRuns = polled?.length ? polled : loadedRuns;

  const polling = usePolling({
    fetchWorkflowStatus,
    setState,
  });

  const publish = useCallback(async () => {
    if (inFlight) return;
    setInFlight(true);
    polling.stopPolling();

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
      // Poll only for a run created for this request — never the previous completed one.
      polling.startPolling(next.requestedAt);
    } else if (next.kind === 'error') {
      setState(next);
      writeStoredState(next);
    }

    setInFlight(false);
  }, [client, inFlight, polling]);

  const reset = useCallback(() => {
    polling.stopPolling();
    clearStoredState();
    setState({ kind: 'idle' });
  }, [polling]);

  // After a finished poll, refresh the Recent builds list.
  useEffect(() => {
    if (state.kind !== 'done') return;
    if (state.workflowStatus.recent?.length) {
      setLoadedRuns(state.workflowStatus.recent);
    }
  }, [state]);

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
