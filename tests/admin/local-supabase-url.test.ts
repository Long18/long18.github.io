import { describe, expect, it } from 'vitest';

import { isLocalSupabaseUrl } from '../../src/admin/local-supabase-url';

describe('isLocalSupabaseUrl', () => {
  it.each(['http://127.0.0.1:55321', 'http://localhost:55321', 'http://localhost'])(
    'is true for loopback %s',
    (url) => expect(isLocalSupabaseUrl(url)).toBe(true),
  );

  it.each([
    'https://puoxwtvjchihwjgnstpg.supabase.co',
    'https://127.0.0.1:55321',
    'http://127.0.0.1.evil.example',
    'http://localhost.example.com',
    'not a url',
    '',
    undefined,
  ])('is false for %s', (url) => expect(isLocalSupabaseUrl(url)).toBe(false));
});
