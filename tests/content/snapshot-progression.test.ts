import { describe, expect, it } from 'vitest';

import { buildSnapshot } from '../../src/content/snapshot/build-snapshot';
import { snapshotFixture } from '../../src/content/snapshot/fixture';
import { pickSnapshot } from '../../src/content/snapshot/load-snapshot';

describe('snapshot progression', () => {
  it('carries the enabled rules in sort order with their labels resolved', () => {
    const { rules } = buildSnapshot(snapshotFixture, 'en').progression!;
    expect(rules.map((rule) => rule.key)).toEqual(['gate_passed', 'project_opened']);
    expect(rules[0]).toEqual({
      key: 'gate_passed',
      label: 'Pass the gate',
      event_names: ['gate_passed'],
      xp: 10,
      counted: 'once',
      cap_xp: null,
      sort: 1,
    });
  });

  it('carries the levels in order with their titles and the daily cap', () => {
    const progression = buildSnapshot(snapshotFixture, 'vi').progression!;
    expect(progression.levels).toEqual([
      { level: 1, xp_required: 0, title: 'Khách' },
      { level: 2, xp_required: 100, title: 'Người chơi' },
    ]);
    expect(progression.rules[0]?.label).toBe('Vượt cổng');
    expect(progression.dailyXpCap).toBe(500);
  });

  it('names the rule a bad row belongs to', () => {
    const rows = { ...snapshotFixture, xp_rule: [{ key: 'broken', xp: -1 }] };
    expect(() => buildSnapshot(rows, 'en')).toThrow('Parse failed for xp_rule row "broken"');
  });

  it('has no progression without a setting row, as in the admin preview', () => {
    const rows = { ...snapshotFixture, xp_rule: [], xp_level: [], game_setting: [] };
    expect(buildSnapshot(rows, 'en').progression).toBeNull();
  });

  it('reads no progression from a snapshot written before it existed', () => {
    const old: Partial<ReturnType<typeof buildSnapshot>> = { ...buildSnapshot(snapshotFixture, 'en') };
    delete old.progression;
    expect(pickSnapshot({ './generated/en.json': old as never }, 'en').progression).toBeNull();
  });
});
