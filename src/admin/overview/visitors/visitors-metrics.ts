import { previousWindow, rangeWindow } from './visitors-ranges';
import { trendClassName, trendPercent } from './trend-percent';

type SessionRow = { visitor_id: string; started_at: string };
type EventRow = { event_name: string; occurred_at: string };
type XpRow = { xp: number; awarded_at: string };

export type VisitorMetricCard = {
  label: string;
  value: string;
  trend: string;
  trendClass: string;
  icon: string;
};

function inRange(iso: string, from: Date, to: Date): boolean {
  const t = Date.parse(iso);
  return t >= from.getTime() && t < to.getTime();
}

function distinctVisitors(sessions: SessionRow[], from: Date, to: Date): number {
  const ids = new Set<string>();
  for (const s of sessions) {
    if (inRange(s.started_at, from, to)) ids.add(s.visitor_id);
  }
  return ids.size;
}

function countEvents(events: EventRow[], name: string, from: Date, to: Date): number {
  let n = 0;
  for (const e of events) {
    if (e.event_name === name && inRange(e.occurred_at, from, to)) n += 1;
  }
  return n;
}

function sumXp(rows: XpRow[], from: Date, to: Date): number {
  let sum = 0;
  for (const r of rows) {
    if (inRange(r.awarded_at, from, to)) sum += r.xp;
  }
  return sum;
}

function formatCount(n: number): string {
  return n.toLocaleString('en-US');
}

export function buildMetricCards(input: {
  sessions: SessionRow[];
  events: EventRow[];
  profileCount: number;
  profilesSeenCurrent: number;
  profilesSeenPrevious: number;
  xpRows: XpRow[];
  labels: {
    visitors7d: string;
    projectsOpened7d: string;
    signedIn: string;
    xpAwarded7d: string;
  };
  now?: Date;
}): VisitorMetricCard[] {
  const now = input.now ?? new Date();
  const current = rangeWindow(7, now);
  const previous = previousWindow(7, now);

  const visitorsNow = distinctVisitors(input.sessions, current.from, current.to);
  const visitorsPrev = distinctVisitors(input.sessions, previous.from, previous.to);
  const opensNow = countEvents(input.events, 'project_opened', current.from, current.to);
  const opensPrev = countEvents(input.events, 'project_opened', previous.from, previous.to);
  const xpNow = sumXp(input.xpRows, current.from, current.to);
  const xpPrev = sumXp(input.xpRows, previous.from, previous.to);

  const vTrend = trendPercent(visitorsNow, visitorsPrev);
  const oTrend = trendPercent(opensNow, opensPrev);
  const sTrend = trendPercent(input.profilesSeenCurrent, input.profilesSeenPrevious);
  const xTrend = trendPercent(xpNow, xpPrev);

  return [
    {
      label: input.labels.visitors7d,
      value: formatCount(visitorsNow),
      trend: vTrend.text,
      trendClass: trendClassName(vTrend.tone),
      icon: '◎',
    },
    {
      label: input.labels.projectsOpened7d,
      value: formatCount(opensNow),
      trend: oTrend.text,
      trendClass: trendClassName(oTrend.tone),
      icon: '▤',
    },
    {
      label: input.labels.signedIn,
      value: formatCount(input.profileCount),
      trend: sTrend.text,
      trendClass: trendClassName(sTrend.tone),
      icon: '☺',
    },
    {
      label: input.labels.xpAwarded7d,
      value: formatCount(xpNow),
      trend: xTrend.text,
      trendClass: trendClassName(xTrend.tone),
      icon: '★',
    },
  ];
}
