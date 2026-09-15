import { describe, expect, it, vi } from 'vitest';

import {
  createAdminAuthProvider,
  NOT_OWNER_REASON,
} from '../../src/admin/auth-provider';

function makeClient(overrides: {
  signInWithOtp?: ReturnType<typeof vi.fn>;
  getSession?: ReturnType<typeof vi.fn>;
  rpc?: ReturnType<typeof vi.fn>;
  signOut?: ReturnType<typeof vi.fn>;
  getUser?: ReturnType<typeof vi.fn>;
}) {
  return {
    auth: {
      signInWithOtp: overrides.signInWithOtp ?? vi.fn(),
      getSession: overrides.getSession ?? vi.fn(),
      signOut: overrides.signOut ?? vi.fn(),
      getUser: overrides.getUser ?? vi.fn(),
    },
    rpc: overrides.rpc ?? vi.fn(),
  } as never;
}

describe('createAdminAuthProvider', () => {
  it('login calls signInWithOtp with admin redirect', async () => {
    const signInWithOtp = vi.fn().mockResolvedValue({ error: null });
    const provider = createAdminAuthProvider(
      makeClient({ signInWithOtp }),
      () => 'https://example.com',
    );

    await provider.login({ email: 'owner@example.com' });

    expect(signInWithOtp).toHaveBeenCalledWith({
      email: 'owner@example.com',
      options: { emailRedirectTo: 'https://example.com/admin' },
    });
  });

  it('check is false without a session', async () => {
    const getSession = vi
      .fn()
      .mockResolvedValue({ data: { session: null }, error: null });
    const provider = createAdminAuthProvider(makeClient({ getSession }));

    const result = await provider.check();

    expect(result.authenticated).toBe(false);
    expect(result.redirectTo).toBe('/admin/sign-in');
  });

  it('check is false with session when is_owner is false', async () => {
    const getSession = vi.fn().mockResolvedValue({
      data: { session: { user: { id: 'u1' } } },
      error: null,
    });
    const rpc = vi.fn().mockResolvedValue({ data: false, error: null });
    const provider = createAdminAuthProvider(makeClient({ getSession, rpc }));

    const result = await provider.check();

    expect(result.authenticated).toBe(false);
    expect(result.redirectTo).toBe('/admin/not-owner');
    expect(result.error?.message).toBe(NOT_OWNER_REASON);
  });

  it('check is true when session and is_owner', async () => {
    const getSession = vi.fn().mockResolvedValue({
      data: { session: { user: { id: 'u1' } } },
      error: null,
    });
    const rpc = vi.fn().mockResolvedValue({ data: true, error: null });
    const provider = createAdminAuthProvider(makeClient({ getSession, rpc }));

    const result = await provider.check();

    expect(result.authenticated).toBe(true);
  });

  it('onError 401 triggers logout', async () => {
    const provider = createAdminAuthProvider(makeClient({}));

    const result = await provider.onError({ statusCode: 401 });

    expect(result.logout).toBe(true);
  });
});