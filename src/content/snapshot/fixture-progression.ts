import type { RawContentRows } from './build-snapshot';

/** Rule, level and setting rows as seeded by `20261123130000_progression.sql`, out of order and with one rule off. */
export const fixtureProgressionRows: Pick<RawContentRows, 'xp_rule' | 'xp_level' | 'game_setting'> = {
  xp_rule: [
    {
      key: 'project_opened',
      label: { en: 'Open a project', vi: 'Mở một dự án' },
      event_names: ['project_opened'],
      xp: 10,
      counted: 'per_project',
      cap_xp: null,
      enabled: true,
      sort: 3,
    },
    {
      key: 'project_shared',
      label: { en: 'Share a project', vi: 'Chia sẻ một dự án' },
      event_names: ['project_shared'],
      xp: 5,
      counted: 'per_project',
      cap_xp: null,
      enabled: false,
      sort: 2,
    },
    {
      key: 'gate_passed',
      label: { en: 'Pass the gate', vi: 'Vượt cổng' },
      event_names: ['gate_passed'],
      xp: 10,
      counted: 'once',
      cap_xp: null,
      enabled: true,
      sort: 1,
    },
  ],
  xp_level: [
    { level: 2, xp_required: 100, title: { en: 'Player', vi: 'Người chơi' } },
    { level: 1, xp_required: 0, title: { en: 'Visitor', vi: 'Khách' } },
  ],
  game_setting: [{ id: 'default', daily_xp_cap: 500 }],
};
