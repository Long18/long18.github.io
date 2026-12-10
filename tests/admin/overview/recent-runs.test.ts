import { describe, expect, it } from 'vitest';

import { lastSuccessfulBuild, runEventLabel, runStatus } from '../../../src/admin/overview/recent-runs';
import type { GitHubRun } from '../../../src/admin/overview/publish-site-types';

const run = (over: Partial<GitHubRun>): GitHubRun =>
  ({
    id: 1,
    event: 'push',
    status: 'completed',
    conclusion: 'success',
    created_at: '2026-12-09T06:00:00Z',
    updated_at: '2026-12-09T06:02:00Z',
    ...over,
  }) as GitHubRun;

describe('recent runs', () => {
  it('names the build state', () => {
    expect(runStatus(run({}))).toEqual({ text: 'Passed', variant: 'success' });
    expect(runStatus(run({ conclusion: 'failure' }))).toEqual({ text: 'Failed', variant: 'failure' });
    expect(runStatus(run({ status: 'in_progress', conclusion: null }))).toEqual({ text: 'Running', variant: 'running' });
    expect(runStatus(run({ status: 'queued', conclusion: null }))).toEqual({ text: 'Queued', variant: 'idle' });
  });

  it('calls a dispatch a publish', () => {
    expect(runEventLabel('repository_dispatch')).toBe('publish');
    expect(runEventLabel('push')).toBe('push');
  });

  it('takes the last build from the newest passed run', () => {
    const runs = [
      run({ id: 3, status: 'in_progress', conclusion: null }),
      run({ id: 2, conclusion: 'failure' }),
      run({ id: 1, updated_at: '2026-12-08T10:00:00Z' }),
    ];
    expect(lastSuccessfulBuild(runs)).toBe('2026-12-08T10:00:00Z');
    expect(lastSuccessfulBuild([])).toBeNull();
  });
});
