import type { VisitorSessions } from './visitor-group-logic';

/** Every browser id behind the chosen visitor rows: a signed-in row can join several browsers (D88). */
export function visitorIdsOf(groups: VisitorSessions[], chosen: Set<string>): string[] {
  return [...new Set(groups.filter((g) => chosen.has(g.id)).flatMap((g) => g.sessions.map((s) => s.visitor_id)))];
}
