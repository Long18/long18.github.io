import { describe, expect, it, vi } from 'vitest';

// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/media-purge/handler';
type Plan = { asset_ids: string[]; folder_ids: string[]; version_keys: string[]; object_keys: string[] };
type Deps = {
  cronSecret: string | undefined;
  isOwner: (auth: string) => Promise<boolean>;
  due: () => Promise<Plan>;
  removeObjects: (keys: string[]) => Promise<string | null>;
  done: (plan: Plan) => Promise<string | null>;
};
type Handler = { handlePurge: (req: Request, deps: Deps) => Promise<Response> };
const loadHandler = (): Promise<Handler> => import(/* @vite-ignore */ HANDLER_PATH);

const plan = (keys: number): Plan => ({
  asset_ids: ['a1'],
  folder_ids: ['f1'],
  version_keys: ['v1'],
  object_keys: Array.from({ length: keys }, (_, i) => `portfolio/assets/a1/${i}.png`),
});

function deps(patch: Partial<Deps> = {}): Deps {
  return {
    cronSecret: 'secret-123',
    isOwner: async () => false,
    due: async () => plan(3),
    removeObjects: vi.fn(async () => null),
    done: vi.fn(async () => null),
    ...patch,
  };
}

const post = (headers: Record<string, string>) =>
  new Request('https://x/media-purge', { method: 'POST', headers });

describe('handlePurge', () => {
  it('refuses a caller with neither the cron secret nor an owner session', async () => {
    const { handlePurge } = await loadHandler();
    const d = deps();
    const res = await handlePurge(post({ 'x-media-purge-secret': 'wrong-1234' }), d);
    expect(res.status).toBe(403);
    expect(d.removeObjects).not.toHaveBeenCalled();
  });

  it('runs for the cron secret: objects in batches of 100, then the rows', async () => {
    const { handlePurge } = await loadHandler();
    const d = deps({ due: async () => plan(250) });
    const res = await handlePurge(post({ 'x-media-purge-secret': 'secret-123' }), d);
    expect(res.status).toBe(200);
    expect(vi.mocked(d.removeObjects).mock.calls.map(([keys]) => keys.length)).toEqual([100, 100, 50]);
    expect(d.done).toHaveBeenCalledTimes(1);
    expect(await res.json()).toEqual({ objects: 250, assets: 1, folders: 1, versions: 1 });
  });

  it('runs for the owner session', async () => {
    const { handlePurge } = await loadHandler();
    const res = await handlePurge(post({ Authorization: 'Bearer t' }), deps({ isOwner: async () => true }));
    expect(res.status).toBe(200);
  });

  it('keeps every row when Storage refuses, so the next run retries', async () => {
    const { handlePurge } = await loadHandler();
    const d = deps({ removeObjects: vi.fn(async () => 'boom') });
    const res = await handlePurge(post({ 'x-media-purge-secret': 'secret-123' }), d);
    expect(res.status).toBe(502);
    expect(d.done).not.toHaveBeenCalled();
  });

  it('ignores the secret header when no secret is configured', async () => {
    const { handlePurge } = await loadHandler();
    const res = await handlePurge(post({ 'x-media-purge-secret': '' }), deps({ cronSecret: undefined }));
    expect(res.status).toBe(403);
  });
});
