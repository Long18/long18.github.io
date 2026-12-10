import { describe, expect, it } from 'vitest';

// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/publish-workflow/handler';
type Deps = Record<string, unknown>;
type Handler = { handlePublishStatus: (req: Request, deps: Deps) => Promise<Response> };
const loadHandler = (): Promise<Handler> => import(/* @vite-ignore */ HANDLER_PATH);

const run = (id: number, event: string) => ({ id, event, status: 'completed', conclusion: 'success' });
const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 });

function deps(recent: Response): Deps {
  return {
    isOwner: async () => true,
    dispatch: async () => ok({}),
    fetchRuns: async () => ok({ workflow_runs: [] }),
    fetchRun: async () => new Response('missing', { status: 404 }),
    fetchJobs: async () => ok({ jobs: [] }),
    fetchRecentRuns: async () => recent,
    now: () => new Date('2026-12-09T00:00:00Z'),
  };
}

const request = () => new Request('https://x/publish-workflow/status', { headers: { Authorization: 'Bearer t' } });

describe('handlePublishStatus recent runs', () => {
  it('returns the five latest Pages runs, whatever started them', async () => {
    const { handlePublishStatus } = await loadHandler();
    const runs = [1, 2, 3, 4, 5, 6].map((id) => run(id, id % 2 ? 'push' : 'repository_dispatch'));
    const res = await handlePublishStatus(request(), deps(ok({ workflow_runs: runs })));
    const body = await res.json();
    expect(body.recent.map((r: { id: number }) => r.id)).toEqual([1, 2, 3, 4, 5]);
  });

  it('returns an empty list when GitHub refuses', async () => {
    const { handlePublishStatus } = await loadHandler();
    const res = await handlePublishStatus(request(), deps(new Response('no', { status: 403 })));
    expect(res.status).toBe(200);
    expect((await res.json()).recent).toEqual([]);
  });
});
