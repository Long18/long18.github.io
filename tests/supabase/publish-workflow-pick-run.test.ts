import { describe, expect, it } from 'vitest';

const HANDLER_PATH = '../../supabase/functions/publish-workflow/handler';
type Handler = {
  pickPublishRun: (
    runs: { id: number; event: string; created_at: string }[],
    opts?: { after?: string | null; runId?: number | null },
  ) => { id: number } | null;
  PUBLISH_RUN_SKEW_MS: number;
};
const loadHandler = (): Promise<Handler> => import(/* @vite-ignore */ HANDLER_PATH);

const run = (id: number, created_at: string, event = 'repository_dispatch') => ({
  id,
  event,
  created_at,
  status: 'completed',
  conclusion: 'success',
});

describe('pickPublishRun', () => {
  it('ignores an older completed dispatch so a new publish is not shown as done', async () => {
    const { pickPublishRun } = await loadHandler();
    const after = '2026-12-10T04:30:00.000Z';
    const older = run(10, '2026-12-10T03:00:00.000Z');
    expect(pickPublishRun([older], { after })).toBeNull();
  });

  it('returns the dispatch created for this request', async () => {
    const { pickPublishRun } = await loadHandler();
    const after = '2026-12-10T04:30:00.000Z';
    const older = run(10, '2026-12-10T03:00:00.000Z');
    const newer = run(11, '2026-12-10T04:30:05.000Z');
    expect(pickPublishRun([newer, older], { after })?.id).toBe(11);
  });

  it('allows a few seconds of clock skew before requestedAt', async () => {
    const { pickPublishRun, PUBLISH_RUN_SKEW_MS } = await loadHandler();
    const after = '2026-12-10T04:30:00.000Z';
    const slightlyBefore = new Date(Date.parse(after) - PUBLISH_RUN_SKEW_MS / 2).toISOString();
    expect(pickPublishRun([run(12, slightlyBefore)], { after })?.id).toBe(12);
  });

  it('returns a specific run by id when reloading a finished publish', async () => {
    const { pickPublishRun } = await loadHandler();
    const runs = [run(11, '2026-12-10T04:30:05.000Z'), run(10, '2026-12-10T03:00:00.000Z')];
    expect(pickPublishRun(runs, { runId: 10 })?.id).toBe(10);
  });
});
