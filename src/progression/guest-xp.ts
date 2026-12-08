import type { ResolvedProgression, ResolvedXpRule } from '../content/snapshot/snapshot-types';

/** One XP award kept on this device; the same rule, subject and cap logic as `public.award_xp`. */
export type GuestAward = { rule: string; subject: string; xp: number; day: string };

export type XpEvent = { event_name: string; properties?: Record<string, unknown> };

function text(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/** The award's subject: what makes it count once. `xpSubject` in track-client-event's `xp-awards.ts` must agree (parity test). */
export function subjectFor(counted: ResolvedXpRule['counted'], properties: Record<string, unknown>): string | null {
  switch (counted) {
    case 'once':
      return 'once';
    case 'per_stage':
      return text(properties.stage);
    case 'per_project':
      return text(properties.project_id);
    case 'per_item': {
      const project = text(properties.project_id);
      const item = text(properties.media_id);
      return project && item ? `${project}:${item}` : null;
    }
  }
}

export function totalXp(awards: readonly GuestAward[]): number {
  return awards.reduce((sum, award) => sum + award.xp, 0);
}

/** The awards one event earns, given the awards already held; `day` is the UTC date the daily cap counts. */
export function awardsFor(
  progression: ResolvedProgression,
  earlier: readonly GuestAward[],
  event: XpEvent,
  day: string,
): GuestAward[] {
  const held = [...earlier];
  const earned: GuestAward[] = [];
  for (const rule of progression.rules) {
    if (!rule.event_names.includes(event.event_name)) continue;
    const subject = subjectFor(rule.counted, event.properties ?? {});
    if (subject === null || held.some((a) => a.rule === rule.key && a.subject === subject)) continue;

    let xp = Math.min(rule.xp, progression.dailyXpCap - totalXp(held.filter((a) => a.day === day)));
    if (rule.counted === 'per_item' && rule.cap_xp !== null) {
      const prefix = subject.split(':')[0];
      const used = totalXp(held.filter((a) => a.rule === rule.key && a.subject.split(':')[0] === prefix));
      xp = Math.min(xp, rule.cap_xp - used);
    }
    if (xp <= 0) continue;

    const award = { rule: rule.key, subject, xp, day };
    held.push(award);
    earned.push(award);
  }
  return earned;
}
