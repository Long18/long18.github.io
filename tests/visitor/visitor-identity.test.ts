import { describe, expect, it } from 'vitest';

import { identityFromMetadata } from '../../src/visitor/visitor-identity';

describe('identityFromMetadata', () => {
  it('reads the name and picture Google shares', () => {
    expect(
      identityFromMetadata({ full_name: ' Ada Lovelace ', name: 'Ada', picture: 'https://lh3.googleusercontent.com/a/x=s96-c' }),
    ).toEqual({ name: 'Ada Lovelace', avatarUrl: 'https://lh3.googleusercontent.com/a/x=s96-c' });
  });

  it('reads the name and avatar GitHub shares, falling back to the login', () => {
    expect(
      identityFromMetadata({ user_name: 'ada', avatar_url: 'https://avatars.githubusercontent.com/u/1?v=4' }),
    ).toEqual({ name: 'ada', avatarUrl: 'https://avatars.githubusercontent.com/u/1?v=4' });
  });

  it('has nothing for an email sign-in', () => {
    expect(identityFromMetadata({ email: 'ada@example.test' })).toEqual({ name: null, avatarUrl: null });
    expect(identityFromMetadata(undefined)).toEqual({ name: null, avatarUrl: null });
  });

  it('drops a picture from any other host: a visitor can rewrite their own metadata', () => {
    expect(identityFromMetadata({ name: 'Ada', avatar_url: 'https://tracker.example/pixel.gif' }).avatarUrl).toBeNull();
    expect(identityFromMetadata({ avatar_url: 'http://avatars.githubusercontent.com/u/1' }).avatarUrl).toBeNull();
    expect(identityFromMetadata({ avatar_url: 'https://evilgithubusercontent.com/u/1' }).avatarUrl).toBeNull();
  });

  it('keeps a name to 80 characters', () => {
    expect(identityFromMetadata({ name: 'x'.repeat(200) }).name).toHaveLength(80);
  });
});
