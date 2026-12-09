import { describe, expect, it } from 'vitest';

// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/publish-workflow/handler';
type Handler = { publishRoute: (pathname: string) => 'status' | 'publish' };
const loadHandler = (): Promise<Handler> => import(/* @vite-ignore */ HANDLER_PATH);

describe('publishRoute', () => {
  it('routes the hosted status path, which arrives without /functions/v1', async () => {
    const { publishRoute } = await loadHandler();
    expect(publishRoute('/publish-workflow/status')).toBe('status');
  });

  it('routes the status path when the prefix is present', async () => {
    const { publishRoute } = await loadHandler();
    expect(publishRoute('/functions/v1/publish-workflow/status')).toBe('status');
  });

  it('routes the function root to publish', async () => {
    const { publishRoute } = await loadHandler();
    expect(publishRoute('/publish-workflow')).toBe('publish');
    expect(publishRoute('/functions/v1/publish-workflow')).toBe('publish');
  });
});
