import { deltaOf, type Delta } from '../../insights/board/board-logic';
import { dayWindow, previousDayWindow } from '../../insights/insights-helpers';

type SessionRow = { visitor_id: string; user_id: string | null; started_at: string };
type EventRow = { event_name: string; occurred_at: string };
type XpRow = { xp: number; awarded_at: string };

export type VisitorMetricCard = {
  label: string;
  value: string;
  delta: Delta;
};

type Window = { from: Date; to: Date };

function inRange(iso: string, { from, to }: Window): boolean {
  const t = Date.parse(iso);
  return t >= from.getTime() && t < to.getTime();
}

function distinct(sessions: SessionRow[], window: Window, key: (s: SessionRow) => string | null): number {
  const ids = new Set<string>();
  for (const s of sessions) {
    const id = key(s);
    if (id && inRange(s.started_at, window)) ids.add(id);
  }
  return ids.size;
}

const byVisitor = (s: SessionRow) => s.visitor_id;
const byUser = (s: SessionRow) => s.user_id;

function countEvents(events: EventRow[], name: string, window: Window): number {
  return events.filter((e) => e.event_name === name && inRange(e.occurred_at, window)).length;
}

function sumXp(rows: XpRow[], window: Window): number {
  return rows.reduce((sum, r) => (inRange(r.awarded_at, window) ? sum + r.xp : sum), 0);
}

function card(label: string, now: number, before: number): VisitorMetricCard {
  return { label, value: now.toLocaleString('en-US'), delta: deltaOf(now, before) };
}

/** Every card counts the chosen period and compares it with the same length just before. */
export function buildMetricCards(input: {
  days: number;
  sessions: SessionRow[];
  events: EventRow[];
  xpRows: XpRow[];
  labels: { visitors: string; projectsOpened: string; signedIn: string; xpAwarded: string };
  now?: Date;
}): VisitorMetricCard[] {
  const now = input.now ?? new Date();
  const current = dayWindow(input.days, now);
  const previous = previousDayWindow(input.days, now);
  const { labels } = input;

  return [
    card(labels.visitors, distinct(input.sessions, current, byVisitor), distinct(input.sessions, previous, byVisitor)),
    card(
      labels.projectsOpened,
      countEvents(input.events, 'project_opened', current),
      countEvents(input.events, 'project_opened', previous),
    ),
    card(labels.signedIn, distinct(input.sessions, current, byUser), distinct(input.sessions, previous, byUser)),
    card(labels.xpAwarded, sumXp(input.xpRows, current), sumXp(input.xpRows, previous)),
  ];
}
