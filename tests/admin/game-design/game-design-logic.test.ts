import { describe, expect, it } from 'vitest';

import type { XpLevelRow, XpRuleRow } from '../../../src/content/schema';
import {
  curvePercent,
  enabledRuleXp,
  formatLastSeen,
  levelError,
  nextLevelDraft,
  nextRuleSort,
  parseEventNames,
  sortPatches,
  totalRuleXp,
  swapRuleSort,
  toPlayerRow,
  withLevel,
} from '../../../src/admin/game-design/game-design-logic';

const lv = (level: number, xp_required: number): XpLevelRow => ({ level, xp_required, title: { en: `L${level}` } });

const rule = (key: string, xp: number, enabled: boolean, sort: number): XpRuleRow => ({
  key,
  label: { en: key },
  event_names: [key],
  xp,
  counted: 'once',
  cap_xp: null,
  enabled,
  sort,
});

describe('rule xp totals', () => {
  const rules = [rule('a', 10, true, 1), rule('b', 20, false, 2), rule('c', 5, true, 3)];
  it('sums only enabled rules', () => {
    expect(enabledRuleXp(rules)).toBe(15);
  });
  it('sums all rule xp for the card title', () => {
    expect(totalRuleXp(rules)).toBe(35);
  });
});

describe('levelError', () => {
  it('accepts a rising curve from 0', () => {
    expect(levelError([lv(2, 100), lv(1, 0), lv(3, 250)])).toBeNull();
    expect(levelError([])).toBeNull();
  });
  it('needs level 1 at 0 XP', () => {
    expect(levelError([lv(1, 10), lv(2, 100)])).toBe('firstZero');
    expect(levelError([lv(2, 100)])).toBe('firstZero');
  });
  it('rejects a flat or falling step', () => {
    expect(levelError([lv(1, 0), lv(2, 100), lv(3, 100)])).toBe('increasing');
    expect(levelError([lv(1, 0), lv(2, 300), lv(3, 200)])).toBe('increasing');
  });
  it('rejects a duplicate level', () => {
    expect(levelError(withLevel([lv(1, 0), lv(2, 100)], null, lv(2, 200)))).toBe('duplicate');
  });
  it('validates an edit in place', () => {
    const levels = [lv(1, 0), lv(2, 100), lv(3, 250)];
    expect(levelError(withLevel(levels, 2, lv(2, 300)))).toBe('increasing');
    expect(levelError(withLevel(levels, 2, lv(2, 150)))).toBeNull();
  });
});

describe('swapRuleSort', () => {
  const rules = [rule('a', 1, true, 1), rule('b', 1, true, 2), rule('c', 1, true, 2)];
  it('swaps sort with the neighbour', () => {
    expect(swapRuleSort(rules, 1, -1)).toEqual([
      { key: 'b', sort: 1 },
      { key: 'a', sort: 2 },
    ]);
  });
  it('breaks a tie', () => {
    expect(swapRuleSort(rules, 1, 1)).toEqual([
      { key: 'b', sort: 3 },
      { key: 'c', sort: 2 },
    ]);
  });
  it('does nothing at an edge', () => {
    expect(swapRuleSort(rules, 0, -1)).toEqual([]);
    expect(swapRuleSort(rules, 2, 1)).toEqual([]);
  });
});

describe('helpers', () => {
  it('parses event names', () => {
    expect(parseEventNames(' project_link_clicked,project_embed_played , ')).toEqual([
      'project_link_clicked',
      'project_embed_played',
    ]);
  });
  it('scales the curve', () => {
    expect(curvePercent(250, 1000)).toBe(25);
    expect(curvePercent(0, 0)).toBe(0);
  });
  it('drafts the next level', () => {
    expect(nextLevelDraft([lv(1, 0), lv(2, 100)])).toMatchObject({ level: 3, xp_required: 200 });
    expect(nextLevelDraft([])).toMatchObject({ level: 1, xp_required: 0 });
  });
  it('patches rule order', () => {
    const rules = [rule('a', 1, true, 1), rule('b', 1, true, 2), rule('c', 1, true, 3)];
    expect(sortPatches(rules, ['b', 'a', 'c'])).toEqual([
      { key: 'b', sort: 1 },
      { key: 'a', sort: 2 },
    ]);
    expect(nextRuleSort(rules)).toBe(4);
  });
  it('formats last seen', () => {
    const recent = new Date(Date.now() - 5 * 60_000).toISOString();
    expect(formatLastSeen(recent)).toBe('5 min ago');
  });
  it('maps a player stat row to a table row', () => {
    const row = {
      user_id: 'u1',
      display_name: 'Linh',
      level: 3,
      xp_total: 312,
      last_seen_at: '2026-11-24T00:00:00Z',
      projects_read: 7,
      projects_tried: 3,
    };
    expect(toPlayerRow(row)).toEqual({ ...row, id: 'u1' });
  });
});
