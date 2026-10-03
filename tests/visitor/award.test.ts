import { describe, expect, it } from 'vitest';

import { awardXp } from '../../src/visitor/award';
import { createFakeVisitorDb } from './fake-visitor-client';

describe('awardXp', () => {
  it('calls award_xp with rule and subject keys', async () => {
    const db = createFakeVisitorDb(
      { session: { user: { id: 'aaaa' } } },
      {},
      { award_xp: { awarded: true, xp: 10 } },
    );
    const result = await awardXp(db, {
      ruleKey: 'project_opened',
      subjectKey: 'slug-a',
    });
    expect(db.calls.rpc).toEqual([
      [
        'award_xp',
        { p_rule_key: 'project_opened', p_subject_key: 'slug-a' },
      ],
    ]);
    expect(result?.awarded).toBe(true);
  });
});