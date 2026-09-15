import { describe, expect, it } from 'vitest';

import { resolveSupabaseClient } from '../../src/admin/supabase-client';

describe('resolveSupabaseClient', () => {
  it('returns null when env vars are missing', () => {
    expect(resolveSupabaseClient(undefined, undefined)).toBeNull();
    expect(resolveSupabaseClient('https://example.supabase.co', undefined)).toBeNull();
    expect(resolveSupabaseClient(undefined, 'anon-key')).toBeNull();
    expect(resolveSupabaseClient('', '')).toBeNull();
  });

  it('returns a client when url and anon key are set', () => {
    const client = resolveSupabaseClient(
      'https://example.supabase.co',
      'test-anon-key',
    );
    expect(client).not.toBeNull();
  });
});