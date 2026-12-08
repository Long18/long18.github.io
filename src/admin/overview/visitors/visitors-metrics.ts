import { deltaOf, type Delta } from '../../insights/board/board-logic';
import { dayWindow, previousDayWindow } from '../../insights/insights-helpers';
import { localDayStart } from './visitors-ranges';

type SessionRow = { visitor_id: string; user_id: string | null; started_at: string };
type EventRow = { event_name: string; occurred_at: string };
type XpRow = { xp: number; awarded_at: string };

export type VisitorMetricCard = {
  label: string;
  value: string;
  delta: Delta;
  /** The period day by day, for the card's trend line. */
  trend: number[];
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

/** The row's local day within the window, or null outside it. */
function dayIndex(iso: string, window: Window, days: number): number | null {
  if (!inRange(iso, window)) return null;
  // round: a daylight-saving day is 23 or 25 hours long.
  const i = Math.round((localDayStart(new Date(iso)).getTime() - window.from.getTime()) / 86_400_000);
  return i >= 0 && i < days ? i : null;
}

function distinctPerDay(sessions: SessionRow[], window: Window, days: number, key: (s: SessionRow) => string | null): number[] {
  const sets = Array.from({ length: days }, () => new Set<string>());
  for (const s of sessions) {
    const i = dayIndex(s.started_at, window, days);
    const id = key(s);
    if (i !== null && id) sets[i].add(id);
  }
  return sets.map((set) => set.size);
}

function sumPerDay<T>(rows: T[], at: (row: T) => string, amount: (row: T) => number, window: Window, days: number): number[] {
  const sums = Array.from({ length: days }, () => 0);
  for (const row of rows) {
    const i = dayIndex(at(row), window, days);
    if (i !== null) sums[i] += amount(row);
  }
  return sums;
}

function card(label: string, now: number, before: number, trend: number[]): VisitorMetricCard {
  return { label, value: now.toLocaleString('en-US'), delta: deltaOf(now, before), trend };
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
  const { labels, days } = input;
  const opens = input.events.filter((e) => e.event_name === 'project_opened');

  return [
    card(
      labels.visitors,
      distinct(input.sessions, current, byVisitor),
      distinct(input.sessions, previous, byVisitor),
      distinctPerDay(input.sessions, current, days, byVisitor),
    ),
    card(
      labels.projectsOpened,
      countEvents(input.events, 'project_opened', current),
      countEvents(input.events, 'project_opened', previous),
      sumPerDay(opens, (e) => e.occurred_at, () => 1, current, days),
    ),
    card(
      labels.signedIn,
      distinct(input.sessions, current, byUser),
      distinct(input.sessions, previous, byUser),
      distinctPerDay(input.sessions, current, days, byUser),
    ),
    card(
      labels.xpAwarded,
      sumXp(input.xpRows, current),
      sumXp(input.xpRows, previous),
      sumPerDay(input.xpRows, (r) => r.awarded_at, (r) => r.xp, current, days),
    ),
  ];
}
