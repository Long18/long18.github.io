import { describe, expect, it } from 'vitest';

import {
  gameSettingRowSchema,
  visitorProfileRowSchema,
  xpAwardRowSchema,
  xpLevelRowSchema,
  xpRuleRowSchema,
} from '../../src/content/schema';

const label = { en: 'Pass the gate', vi: 'Vượt cổng' };

describe('progression schema rows', () => {
  it('parses xp_rule seed shape', () => {
    const parsed = xpRuleRowSchema.parse({
      key: 'gate_passed',
      label,
      event_names: ['gate_passed'],
      xp: 10,
      counted: 'once',
      cap_xp: null,
      enabled: true,
      sort: 1,
    });
    expect(parsed.counted).toBe('once');
  });

  it('parses xp_level seed shape', () => {
    xpLevelRowSchema.parse({
      level: 2,
      xp_required: 100,
      title: { en: 'Player', vi: 'Người chơi' },
    });
  });

  it('parses visitor_profile and award rows', () => {
    visitorProfileRowSchema.parse({
      user_id: '550e8400-e29b-41d4-a716-446655440000',
      display_name: 'Visitor',
      avatar_url: null,
      xp_total: 10,
      level: 1,
      created_at: '2026-01-01T00:00:00.000Z',
      last_seen_at: '2026-01-01T00:00:00.000Z',
    });

    xpAwardRowSchema.parse({
      id: '6ba7b810-9dad-11d1-80b4-00c04fd430c8',
      user_id: '550e8400-e29b-41d4-a716-446655440000',
      rule_key: 'gate_passed',
      subject_key: '_',
      xp: 10,
      event_id: null,
      awarded_at: '2026-01-01T00:00:00.000Z',
    });
  });

  it('parses game_setting row', () => {
    expect(gameSettingRowSchema.parse({ id: 'default', daily_xp_cap: 500 }).daily_xp_cap).toBe(
      500,
    );
  });
});