import { describe, expect, it } from 'vitest';

import {
  isJwtServiceRoleKey,
  resolveServiceRoleJwt,
} from '../../scripts/vite/local-owner-service-key.mjs';

describe('local-owner service role key', () => {
  it('accepts only JWT-shaped keys', () => {
    expect(isJwtServiceRoleKey('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.a.b')).toBe(true);
    expect(isJwtServiceRoleKey('sb_secret_abc')).toBe(false);
    expect(isJwtServiceRoleKey(undefined)).toBe(false);
  });

  it('prefers an explicit JWT over an sb_secret SERVICE_ROLE_KEY', async () => {
    const key = await resolveServiceRoleJwt(
      {
        SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_wrong',
        SUPABASE_SERVICE_ROLE_JWT: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.a.b',
      },
      { statusRunner: async () => ({}) },
    );
    expect(key.startsWith('eyJ')).toBe(true);
  });

  it('falls back to supabase status when env only has sb_secret_', async () => {
    const key = await resolveServiceRoleJwt(
      { SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_wrong' },
      {
        statusRunner: async () => ({
          SERVICE_ROLE_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.from.status',
        }),
      },
    );
    expect(key).toContain('from.status');
  });

  it('names the JWT requirement when nothing resolves', async () => {
    await expect(
      resolveServiceRoleJwt(
        { SUPABASE_SERVICE_ROLE_KEY: 'sb_secret_wrong' },
        { statusRunner: async () => ({ SECRET_KEY: 'sb_secret_other' }) },
      ),
    ).rejects.toThrow(/JWT service_role/);
  });
});
