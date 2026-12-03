import type { SupabaseClient } from '@supabase/supabase-js';
import { describe, expect, it, vi } from 'vitest';

import { loginWithProvider } from '../../src/admin/oauth-login';

function clientWith(signInWithOAuth: ReturnType<typeof vi.fn>): Pick<SupabaseClient, 'auth'> {
  return { auth: { signInWithOAuth } } as unknown as Pick<SupabaseClient, 'auth'>;
}

describe('loginWithProvider', () => {
  it('starts OAuth for the chosen provider and returns to /admin on the same origin', async () => {
    const signInWithOAuth = vi.fn().mockResolvedValue({ data: {}, error: null });

    const result = await loginWithProvider(clientWith(signInWithOAuth), 'github', 'https://long18.github.io');

    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'github',
      options: { redirectTo: 'https://long18.github.io/admin' },
    });
    expect(result).toEqual({ success: true });
  });

  it('reports the Supabase error when the provider cannot start', async () => {
    const error = { message: 'Provider is not enabled' };
    const signInWithOAuth = vi.fn().mockResolvedValue({ data: {}, error });

    const result = await loginWithProvider(clientWith(signInWithOAuth), 'google', 'https://long18.github.io');

    expect(result).toEqual({ success: false, error });
  });
});
