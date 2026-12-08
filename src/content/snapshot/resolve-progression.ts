import { gameSettingRowSchema, xpLevelRowSchema, xpRuleRowSchema } from '../schema';

import { resolveI18n, type SnapshotLocale } from './resolve-i18n';
import { parseTable } from './snapshot-row-resolve';
import type { RawContentRows, ResolvedProgression } from './snapshot-types';

/** The public XP rules, levels and daily cap, so the pill can count guest XP with no Supabase call; null with no setting row (the admin preview). */
export function resolveProgression(rows: RawContentRows, locale: SnapshotLocale): ResolvedProgression | null {
  const setting = parseTable('game_setting', gameSettingRowSchema, rows.game_setting).find(
    (row) => row.id === 'default',
  );
  if (!setting) return null;

  return {
    rules: parseTable('xp_rule', xpRuleRowSchema, rows.xp_rule, 'key')
      .filter((rule) => rule.enabled)
      .sort((a, b) => a.sort - b.sort)
      .map((rule) => ({
        key: rule.key,
        label: resolveI18n(rule.label, locale),
        event_names: rule.event_names,
        xp: rule.xp,
        counted: rule.counted,
        cap_xp: rule.cap_xp,
        sort: rule.sort,
      })),
    levels: parseTable('xp_level', xpLevelRowSchema, rows.xp_level)
      .sort((a, b) => a.level - b.level)
      .map((level) => ({ ...level, title: resolveI18n(level.title, locale) })),
    dailyXpCap: setting.daily_xp_cap,
  };
}
