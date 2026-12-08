import type { XpLevelRow, XpRuleRow } from '../../content/schema';

export type LevelError = 'firstZero' | 'increasing' | 'duplicate';

export type PlayerStatRow = {
  user_id: string;
  display_name: string;
  level: number;
  xp_total: number;
  last_seen_at: string;
  projects_read: number;
  projects_tried: number;
  /** From `owner_visitor_identities`: the email when the name is the provider's, and the picture. */
  email?: string | null;
  avatar_url?: string | null;
};

export function totalRuleXp(rules: XpRuleRow[]): number {
  return rules.reduce((sum, r) => sum + r.xp, 0);
}

export function enabledRuleXp(rules: XpRuleRow[]): number {
  return rules.reduce((sum, r) => (r.enabled ? sum + r.xp : sum), 0);
}

/** The level table after replacing `original` (null for a new level) with `next`. */
export function withLevel(levels: XpLevelRow[], original: number | null, next: XpLevelRow): XpLevelRow[] {
  return [...levels.filter((l) => l.level !== original), next];
}

/** Level 1 needs 0 XP, levels are unique, and XP needed rises strictly with the level. */
export function levelError(levels: XpLevelRow[]): LevelError | null {
  const sorted = [...levels].sort((a, b) => a.level - b.level);
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i]!.level === sorted[i - 1]!.level) return 'duplicate';
  }
  if (sorted.length > 0 && (sorted[0]!.level !== 1 || sorted[0]!.xp_required !== 0)) return 'firstZero';
  for (let i = 1; i < sorted.length; i += 1) {
    if (sorted[i]!.xp_required <= sorted[i - 1]!.xp_required) return 'increasing';
  }
  return null;
}

/** The two sort updates that move rule `index` one place up (-1) or down (+1); none at an edge. */
export function swapRuleSort(rules: XpRuleRow[], index: number, step: -1 | 1): Array<Pick<XpRuleRow, 'key' | 'sort'>> {
  const a = rules[index];
  const b = rules[index + step];
  if (!a || !b) return [];
  const sortA = a.sort === b.sort ? a.sort + step : b.sort;
  return [
    { key: a.key, sort: sortA },
    { key: b.key, sort: a.sort },
  ];
}

export function parseEventNames(text: string): string[] {
  return text
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function curvePercent(xp: number, maxXp: number): number {
  return maxXp > 0 ? Math.round((xp / maxXp) * 100) : 0;
}

export function nextRuleSort(rules: XpRuleRow[]): number {
  return rules.reduce((max, r) => Math.max(max, r.sort), 0) + 1;
}

export function sortPatches(rules: XpRuleRow[], ids: string[]): Array<Pick<XpRuleRow, 'key' | 'sort'>> {
  const byId = new Map(rules.map((r) => [r.key, r]));
  return ids
    .map((id, index) => {
      const row = byId.get(id);
      const sort = index + 1;
      return row && row.sort !== sort ? { key: id, sort } : null;
    })
    .filter((p): p is Pick<XpRuleRow, 'key' | 'sort'> => p !== null);
}

/** Port-style relative last seen labels. */
export function formatLastSeen(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  if (ms < 60_000) return 'just now';
  const min = Math.floor(ms / 60_000);
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.floor(h / 24);
  if (d === 1) return 'yesterday';
  if (d < 7) return `${d} days ago`;
  if (d < 14) return 'last week';
  return new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}


export function nextLevelDraft(levels: XpLevelRow[]): XpLevelRow {
  const last = [...levels].sort((a, b) => b.level - a.level)[0];
  return last
    ? { level: last.level + 1, xp_required: last.xp_required + 100, title: { en: '' } }
    : { level: 1, xp_required: 0, title: { en: '' } };
}

export function toPlayerRow(row: PlayerStatRow): PlayerStatRow & { id: string } {
  return { ...row, id: row.user_id };
}
