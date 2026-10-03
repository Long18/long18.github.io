import { describe, expect, it } from 'vitest';

import { createVisitorClient } from '../../src/visitor/visitor-client';
import { createFakeVisitorDb } from './fake-visitor-client';

const levels = [
  { level: 1, xp_required: 0, title: { en: 'Visitor', vi: 'Khách' } },
  { level: 2, xp_required: 100, title: { en: 'Player', vi: 'Người chơi' } },
];

const rules = [
  {
    key: 'project_opened',
    label: { en: 'Read a project', vi: 'Đọc một dự án' },
    event_names: ['project_opened'],
    xp: 10,
    counted: 'per_project' as const,
    cap_xp: null,
    enabled: true,
    sort: 1,
  },
];

describe('visitor client', () => {
  it('fake client returns filtered awards', async () => {
    const userId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const db = createFakeVisitorDb(
      { session: null },
      {
        xp_award: [
          {
            id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
            user_id: userId,
            rule_key: 'project_opened',
            subject_key: 'heroic-defense',
            xp: 10,
            event_id: null,
            awarded_at: '2026-01-01T00:00:00.000Z',
          },
        ],
      },
    );
    const res = await db.from('xp_award').select('*').eq('user_id', userId);
    expect(res.data).toHaveLength(1);
  });
  it('returns signed-out snapshot without a session', async () => {
    const db = createFakeVisitorDb({ session: null }, { xp_level: levels, xp_rule: rules });
    const client = createVisitorClient(db);
    const snapshot = await client.loadSnapshot('en');
    expect(snapshot.signedIn).toBe(false);
    expect(snapshot.rules).toHaveLength(1);
  });

  it('loads profile awards when signed in', async () => {
    const userId = 'cccccccc-cccc-4ccc-8ccc-cccccccccccc';
    const profile = {
      user_id: userId,
      display_name: 'Ada',
      avatar_url: null,
      xp_total: 10,
      level: 1,
      created_at: '2026-01-01T00:00:00.000Z',
      last_seen_at: '2026-01-01T00:00:00.000Z',
    };
    const db = createFakeVisitorDb(
      { session: { user: { id: userId, email: 'ada@example.com' } } },
      {
        xp_level: levels,
        xp_rule: rules,
        visitor_profile: [profile],
        xp_award: [
          {
            id: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
            user_id: userId,
            rule_key: 'project_opened',
            subject_key: 'heroic-defense',
            xp: 10,
            event_id: null,
            awarded_at: '2026-01-01T00:00:00.000Z',
          },
        ],
      },
    );
    const client = createVisitorClient(db);
    const snapshot = await client.loadSnapshot('vi');
    expect(snapshot.signedIn).toBe(true);
    expect(snapshot.awards).toHaveLength(1);
    expect(snapshot.progress.levelTitle).toBe('Khách');
  });

  it('deleteMyAccount calls delete_my_account rpc', async () => {
    const db = createFakeVisitorDb(
      { session: { user: { id: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc' } } },
      { xp_level: levels, xp_rule: rules },
    );
    const client = createVisitorClient(db);
    await client.deleteMyAccount();
    expect(db.calls.rpc).toEqual([['delete_my_account', null]]);
  });

  it('sends otp with redirect path', async () => {
    const db = createFakeVisitorDb({ session: null }, { xp_level: levels, xp_rule: rules });
    const client = createVisitorClient(db);
    await client.signInWithEmail('a@b.co', '/me/');
    expect(db.calls.otp[0]).toMatchObject({
      email: 'a@b.co',
      options: { emailRedirectTo: expect.stringContaining('/me/') },
    });
  });
});