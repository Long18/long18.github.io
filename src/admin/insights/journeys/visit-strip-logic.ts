export type StripVisit = { id: string; at: string; events: number };

/** `left` is 0–100 along the window; `size` is the dot's diameter in px. */
export type StripDot = StripVisit & { left: number; size: number; newest: boolean };

const MIN_DOT = 6;
const MAX_DOT = 12;
const LIVE_MS = 5 * 60_000;

/** Visits inside the window as dots sized by events (area-like, sqrt); older visits are only counted. */
export function visitStrip(visits: StripVisit[], now: number, windowMs: number): { dots: StripDot[]; earlier: number } {
  const start = now - windowMs;
  const inside = visits.filter((v) => Date.parse(v.at) >= start);
  const most = Math.max(1, ...inside.map((v) => v.events));
  const newestAt = Math.max(...inside.map((v) => Date.parse(v.at)));
  const dots = inside.map((v) => {
    const t = Date.parse(v.at);
    return {
      ...v,
      left: Math.round(Math.min(1, (t - start) / windowMs) * 1000) / 10,
      size: Math.round(MIN_DOT + (MAX_DOT - MIN_DOT) * Math.sqrt(Math.max(0, v.events) / most)),
      newest: t === newestAt,
    };
  });
  return { dots, earlier: visits.length - inside.length };
}

/** Someone counts as on the site when their last event is under five minutes old. */
export function isLiveNow(lastAt: string, now: number): boolean {
  return now - Date.parse(lastAt) < LIVE_MS;
}
