import type { XpLevelRow } from '../content/schema/progression-xp-level';
import type { VisitorProgress } from './visitor-types';

export function levelForXp(levels: XpLevelRow[], xp: number): XpLevelRow {
  const sorted = [...levels].sort((a, b) => a.level - b.level);
  let current = sorted[0] ?? { level: 1, xp_required: 0, title: { en: 'Visitor', vi: 'Khách' } };
  for (const row of sorted) {
    if (xp >= row.xp_required) {
      current = row;
    }
  }
  return current;
}

export function visitorProgress(
  levels: XpLevelRow[],
  xp: number,
  locale: 'en' | 'vi',
): VisitorProgress {
  const current = levelForXp(levels, xp);
  const next = levels.find((row) => row.level === current.level + 1);
  if (!next) {
    return {
      xpToNext: null,
      progressPercent: 100,
      levelTitle: current.title[locale] ?? current.title.en,
    };
  }
  const span = next.xp_required - current.xp_required;
  const done = xp - current.xp_required;
  const progressPercent =
    span <= 0 ? 100 : Math.max(0, Math.min(100, Math.round((done / span) * 100)));
  return {
    xpToNext: Math.max(next.xp_required - xp, 0),
    progressPercent,
    levelTitle: current.title[locale] ?? current.title.en,
  };
}