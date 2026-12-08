/**
 * Turns tracked events into `public.award_xp` calls for a signed-in visitor (progression doc § 6.3).
 * No imports: Deno serves it, and Vitest loads it directly.
 */

export type XpCounted = 'once' | 'per_stage' | 'per_project' | 'per_item';

export type XpRule = { key: string; event_names: string[]; counted: XpCounted };

export type XpEventLike = { event_name: string; properties?: Record<string, unknown> | null };

/** What `award_xp` answers: `awarded` with the XP, or a reason such as `duplicate` or `daily_cap`. */
export type XpAwardResult = { awarded: boolean } & Record<string, unknown>;

export type XpAwardDeps = {
  /** Enabled rules only. */
  loadXpRules: () => Promise<XpRule[]>;
  /** The visitor's recorded events with these names, oldest first. */
  loadVisitorXpEvents: (visitorId: string, eventNames: string[]) => Promise<XpEventLike[]>;
  awardXp: (ruleKey: string, subjectKey: string, userId: string) => Promise<XpAwardResult>;
};

/** The event that keeps a guest's XP: the visitor's earlier events are awarded when it arrives. */
export const SIGN_IN_EVENT = 'auth_signin_success';

function text(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/** Same keys as `subjectFor` in `src/progression/guest-xp.ts` (tests/supabase/track-client-event-xp.test.ts). */
export function xpSubject(counted: XpCounted, properties: Record<string, unknown>): string | null {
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

/** Each rule and subject the events earn, once, in event order. */
export function xpClaims(rules: XpRule[], events: XpEventLike[]): { rule: string; subject: string }[] {
  const claims: { rule: string; subject: string }[] = [];
  const seen = new Set<string>();
  for (const event of events) {
    for (const rule of rules) {
      if (!rule.event_names.includes(event.event_name)) continue;
      const subject = xpSubject(rule.counted, event.properties ?? {});
      const id = `${rule.key}\u0000${subject}`;
      if (subject === null || seen.has(id)) continue;
      seen.add(id);
      claims.push({ rule: rule.key, subject });
    }
  }
  return claims;
}

/**
 * Awards the batch's events; a batch holding the sign-in event awards the visitor's whole recorded history
 * instead (the batch is already stored, so it is part of it). `award_xp` keeps each award unique.
 */
export async function awardXpForEvents(
  deps: XpAwardDeps,
  userId: string,
  visitorId: string,
  batch: XpEventLike[],
): Promise<XpAwardResult[]> {
  const rules = await deps.loadXpRules();
  const names = [...new Set(rules.flatMap((rule) => rule.event_names))];
  const events = batch.some((event) => event.event_name === SIGN_IN_EVENT)
    ? await deps.loadVisitorXpEvents(visitorId, names)
    : batch;
  const awarded: XpAwardResult[] = [];
  for (const claim of xpClaims(rules, events)) {
    const result = await deps.awardXp(claim.rule, claim.subject, userId);
    if (result.awarded) awarded.push(result);
  }
  return awarded;
}
