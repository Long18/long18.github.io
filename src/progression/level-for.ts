import type { ResolvedXpLevel } from '../content/snapshot/snapshot-types';

/** The level an XP total reaches, the next one, and the share of the way there (1 at the last level). */
export function levelFor(
  levels: readonly ResolvedXpLevel[],
  xp: number,
): { current: ResolvedXpLevel | null; next: ResolvedXpLevel | null; share: number } {
  const reached = levels.filter((level) => level.xp_required <= xp);
  const current = reached[reached.length - 1] ?? null;
  const next = levels.find((level) => level.xp_required > xp) ?? null;
  if (!current) return { current: null, next, share: 0 };
  if (!next) return { current, next: null, share: 1 };
  return { current, next, share: (xp - current.xp_required) / (next.xp_required - current.xp_required) };
}
