import { describe, expect, it } from 'vitest';

// Loaded by path so tsc does not type-check the Deno module (its imports end in .ts).
const HANDLER_PATH = '../../supabase/functions/media/handler';
type Handler = { mediaRoute: (pathname: string) => 'purge' | 'share' | null };
const loadHandler = (): Promise<Handler> => import(/* @vite-ignore */ HANDLER_PATH);

describe('mediaRoute', () => {
  it('routes purge and share on the hosted path', async () => {
    const { mediaRoute } = await loadHandler();
    expect(mediaRoute('/media/purge')).toBe('purge');
    expect(mediaRoute('/media/share')).toBe('share');
  });

  it('routes when the functions prefix is present', async () => {
    const { mediaRoute } = await loadHandler();
    expect(mediaRoute('/functions/v1/media/purge')).toBe('purge');
    expect(mediaRoute('/functions/v1/media/share')).toBe('share');
  });

  it('refuses the function root and unknown paths', async () => {
    const { mediaRoute } = await loadHandler();
    expect(mediaRoute('/media')).toBeNull();
    expect(mediaRoute('/functions/v1/media')).toBeNull();
    expect(mediaRoute('/media/other')).toBeNull();
  });
});
