import { describe, expect, it } from 'vitest';

import type { ResolvedProgression, ResolvedXpRule } from '../../src/content/snapshot/snapshot-types';
import { awardsFor, totalXp, type GuestAward } from '../../src/progression/guest-xp';

function rule(key: string, over: Partial<ResolvedXpRule>): ResolvedXpRule {
  return { key, label: key, event_names: [key], xp: 10, counted: 'once', cap_xp: null, sort: 1, ...over };
}

const progression: ResolvedProgression = {
  rules: [
    rule('gate_passed', { xp: 10 }),
    rule('stage_completed', { xp: 20, counted: 'per_stage' }),
    rule('project_opened', { xp: 10, counted: 'per_project' }),
    rule('project_media_opened', { xp: 2, counted: 'per_item', cap_xp: 3 }),
    rule('project_try', { xp: 25, counted: 'per_project', event_names: ['project_link_clicked', 'project_embed_played'] }),
  ],
  levels: [],
  dailyXpCap: 50,
};

const DAY = '2026-12-08';

function award(event_name: string, properties: Record<string, unknown> = {}, earlier: GuestAward[] = [], day = DAY) {
  return awardsFor(progression, earlier, { event_name, properties }, day);
}

describe('guest XP', () => {
  it('awards a once rule one time', () => {
    const first = award('gate_passed', { stage: 'player' });
    expect(first).toEqual([{ rule: 'gate_passed', subject: 'once', xp: 10, day: DAY }]);
    expect(award('gate_passed', { stage: 'stack' }, first)).toEqual([]);
  });

  it('awards per stage and per project by their subject', () => {
    const stage = award('stage_completed', { stage: 'player' });
    expect(stage[0]?.subject).toBe('player');
    expect(award('stage_completed', { stage: 'player' }, stage)).toEqual([]);
    expect(award('stage_completed', { stage: 'stack' }, stage)[0]?.xp).toBe(20);
    expect(award('project_opened', { project_id: 'jewel-sort' })[0]?.subject).toBe('jewel-sort');
  });

  it('awards nothing when the subject is missing or no rule matches', () => {
    expect(award('stage_completed')).toEqual([]);
    expect(award('project_opened', { project_id: '' })).toEqual([]);
    expect(award('menu_opened')).toEqual([]);
  });

  it('lets one rule take several event names, once per project', () => {
    const tried = award('project_link_clicked', { project_id: 'tap-music' });
    expect(tried).toEqual([{ rule: 'project_try', subject: 'tap-music', xp: 25, day: DAY }]);
    expect(award('project_embed_played', { project_id: 'tap-music' }, tried)).toEqual([]);
  });

  it('caps per item rules per project', () => {
    const one = award('project_media_opened', { project_id: 'p', media_id: 'a' });
    expect(one[0]).toMatchObject({ subject: 'p:a', xp: 2 });
    expect(award('project_media_opened', { project_id: 'p', media_id: 'b' }, one)[0]?.xp).toBe(1);
    const full = [...one, { rule: 'project_media_opened', subject: 'p:b', xp: 1, day: DAY }];
    expect(award('project_media_opened', { project_id: 'p', media_id: 'c' }, full)).toEqual([]);
    expect(award('project_media_opened', { project_id: 'q', media_id: 'a' }, full)[0]?.xp).toBe(2);
  });

  it('stops at the daily cap and starts again the next day', () => {
    const today: GuestAward[] = [{ rule: 'stage_completed', subject: 'player', xp: 45, day: DAY }];
    expect(award('stage_completed', { stage: 'stack' }, today)[0]?.xp).toBe(5);
    const capped = [...today, { rule: 'stage_completed', subject: 'stack', xp: 5, day: DAY }];
    expect(award('stage_completed', { stage: 'timeline' }, capped)).toEqual([]);
    expect(award('stage_completed', { stage: 'timeline' }, capped, '2026-12-09')[0]?.xp).toBe(20);
  });

  it('counts the daily cap across two rules of one event', () => {
    const near: GuestAward[] = [{ rule: 'stage_completed', subject: 'player', xp: 40, day: DAY }];
    const both = awardsFor(
      { ...progression, rules: [...progression.rules, rule('double', { event_names: ['project_opened'], xp: 10 })] },
      near,
      { event_name: 'project_opened', properties: { project_id: 'x' } },
      DAY,
    );
    expect(totalXp(both)).toBe(10);
  });

  it('sums the awards', () => {
    expect(totalXp([])).toBe(0);
    expect(totalXp([...award('gate_passed'), ...award('project_opened', { project_id: 'a' })])).toBe(20);
  });
});
