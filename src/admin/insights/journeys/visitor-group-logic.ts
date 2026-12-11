import type { LiveLogEvent } from '../enhanced-types';

import type { JourneySessionRow } from './journeys-logic';

/** One visitor's sessions in the Journeys list; `id` is the account when known, else the browser. */
export type VisitorSessions = {
  id: string;
  /** Newest session: place, device, last seen. */
  latest: JourneySessionRow;
  /** A signed-in session when there is one, for the name and picture. */
  who: JourneySessionRow;
  sessions: JourneySessionRow[];
  events: number;
  sources: string[];
};

export type LiveLogSession = { id: string; latest: LiveLogEvent; events: LiveLogEvent[] };

/** One visitor's events in the live log, split by session. */
export type LiveLogVisitor = {
  id: string;
  userId: string | null;
  latest: LiveLogEvent;
  sessions: LiveLogSession[];
  events: number;
};

/** Key per row: the account, else the account its browser signed in with on another row, else the browser. */
function visitorKey<T>(rows: T[], browser: (row: T) => string, account: (row: T) => string | null) {
  const accountOf = new Map<string, string>();
  for (const row of rows) {
    const user = account(row);
    if (user) accountOf.set(browser(row), user);
  }
  return (row: T) => account(row) ?? accountOf.get(browser(row)) ?? browser(row);
}

/** Groups in first-seen order; rows keep their order inside a group. */
function groupInOrder<T>(rows: T[], key: (row: T) => string): [string, T[]][] {
  const groups = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    const list = groups.get(k);
    if (list) list.push(row);
    else groups.set(k, [row]);
  }
  return [...groups];
}

/** Sessions arrive newest first, so the first visitor is the one seen last. */
export function groupSessionsByVisitor(rows: JourneySessionRow[]): VisitorSessions[] {
  const key = visitorKey(rows, (r) => r.visitor_id, (r) => r.user_id);
  return groupInOrder(rows, key).map(([id, sessions]) => ({
    id,
    latest: sessions[0],
    who: sessions.find((s) => s.user_id) ?? sessions[0],
    sessions,
    events: sessions.reduce((sum, s) => sum + s.events, 0),
    sources: [...new Set(sessions.map((s) => s.source))],
  }));
}

/** The log arrives newest first, so visitors and their sessions come latest activity first. */
export function groupEventsByVisitor(events: LiveLogEvent[]): LiveLogVisitor[] {
  const key = visitorKey(events, (e) => e.visitorId, (e) => e.userId);
  return groupInOrder(events, key).map(([id, own]) => ({
    id,
    userId: own.find((e) => e.userId)?.userId ?? null,
    latest: own[0],
    sessions: groupInOrder(own, (e) => e.sessionId).map(([sessionId, list]) => ({
      id: sessionId,
      latest: list[0],
      events: list,
    })),
    events: own.length,
  }));
}
