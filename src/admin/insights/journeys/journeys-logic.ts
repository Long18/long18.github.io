import { formatRelativeTime } from '../../overview/overview-time';

export type RawSessionRow = {
  id: string;
  visitor_id: string;
  user_id: string | null;
  ignored: boolean;
  started_at: string;
  landing_path: string;
  device_type: string;
  source: string;
  campaign: string;
  events: number;
};

export type JourneySessionRow = RawSessionRow & {
  visitorName: string;
  /** The account email when `visitorName` is the provider's name; the picture (`owner_visitor_identities`). */
  visitorEmail: string | null;
  avatarUrl: string | null;
  pages: number;
  /** The pages in visit order, shortened for the list. */
  path: { pages: string[]; more: number };
  /** Every page the session viewed, for the page filter. */
  visited: string[];
  country: string | null;
  city: string | null;
};

export type StepEvent = {
  event_name: string;
  page_path: string;
  occurred_at: string;
};

export function parseSessionRows(raw: unknown): RawSessionRow[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const id = typeof row.id === 'string' ? row.id : '';
      if (!id) return null;
      return {
        id,
        visitor_id: typeof row.visitor_id === 'string' ? row.visitor_id : '',
        user_id: typeof row.user_id === 'string' ? row.user_id : null,
        ignored: Boolean(row.ignored),
        started_at: typeof row.started_at === 'string' ? row.started_at : '',
        landing_path: typeof row.landing_path === 'string' ? row.landing_path : '/',
        device_type: typeof row.device_type === 'string' ? row.device_type : '',
        source: typeof row.source === 'string' ? row.source : 'direct',
        campaign: typeof row.campaign === 'string' ? row.campaign : 'none',
        events: typeof row.events === 'number' ? row.events : Number(row.events) || 0,
      };
    })
    .filter((row): row is RawSessionRow => row !== null);
}

export function parseStepEvents(raw: unknown): StepEvent[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (!item || typeof item !== 'object') return null;
      const row = item as Record<string, unknown>;
      const event_name = typeof row.event_name === 'string' ? row.event_name : '';
      const page_path = typeof row.page_path === 'string' ? row.page_path : '';
      const occurred_at = typeof row.occurred_at === 'string' ? row.occurred_at : '';
      if (!event_name || !page_path || !occurred_at) return null;
      return { event_name, page_path, occurred_at };
    })
    .filter((row): row is StepEvent => row !== null);
}

export function visitorLabel(name: string | undefined, userId: string | null): string {
  if (name?.trim()) return name.trim();
  return userId ? 'Visitor' : 'Anonymous visitor';
}

export function countDistinctPages(events: StepEvent[]): number {
  const pages = new Set(events.map((e) => e.page_path));
  return pages.size;
}

export function aggregatePageCounts(
  rows: Array<{ session_id: string; page_path: string }>,
): Map<string, number> {
  const bySession = new Map<string, Set<string>>();
  for (const row of rows) {
    let set = bySession.get(row.session_id);
    if (!set) {
      set = new Set();
      bySession.set(row.session_id, set);
    }
    set.add(row.page_path);
  }
  const out = new Map<string, number>();
  for (const [id, pages] of bySession) out.set(id, pages.size);
  return out;
}

export function filterByVisitor(rows: JourneySessionRow[], visitorId: string | null): JourneySessionRow[] {
  if (!visitorId?.trim()) return rows;
  const needle = visitorId.trim().toLowerCase();
  return rows.filter(
    (row) =>
      row.visitor_id.toLowerCase() === needle ||
      row.visitorName.toLowerCase().includes(needle) ||
      Boolean(row.visitorEmail?.toLowerCase().includes(needle)),
  );
}

export function formatDurationMs(ms: number): string {
  const sec = Math.max(0, Math.round(ms / 1000));
  if (sec < 60) return `${sec} s`;
  const min = Math.floor(sec / 60);
  const rest = sec % 60;
  return rest > 0 ? `${min} m ${rest} s` : `${min} m`;
}

export function summarizeEventNames(names: string[]): string {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts.entries()]
    .map(([name, count]) => (count > 1 ? `${name} ×${count}` : name))
    .join(', ');
}

/** Port journey steps: page, dwell until the next page, events on that page. */
export function buildJourneyStepLines(events: StepEvent[]): string[] {
  if (events.length === 0) return [];
  const sorted = [...events].sort((a, b) => Date.parse(a.occurred_at) - Date.parse(b.occurred_at));
  const pages: string[] = [];
  for (const event of sorted) {
    if (!pages.includes(event.page_path)) pages.push(event.page_path);
  }
  const lastAt = Date.parse(sorted[sorted.length - 1].occurred_at);
  const lines: string[] = [];
  for (let i = 0; i < pages.length; i += 1) {
    const page = pages[i];
    const onPage = sorted.filter((e) => e.page_path === page);
    const firstAt = Date.parse(onPage[0].occurred_at);
    const nextPage = pages[i + 1];
    const nextEvent = nextPage ? sorted.find((e) => e.page_path === nextPage) : null;
    const endAt = nextEvent ? Date.parse(nextEvent.occurred_at) : lastAt;
    const dwell = formatDurationMs(endAt - firstAt);
    const eventsOnPage = summarizeEventNames(onPage.map((e) => e.event_name));
    lines.push(`${page}  ·  ${dwell}  ·  ${eventsOnPage}`);
  }
  return lines;
}

export function journeyMetaLine(
  source: string,
  campaign: string,
  startedAt: string,
  device: string,
): string {
  const rel = formatRelativeTime(startedAt);
  const deviceLabel = device || 'unknown';
  return `${source} · ${campaign} · ${rel} · ${deviceLabel}`;
}

export function startedCell(startedAt: string): string {
  return formatRelativeTime(startedAt);
}
/** Steps in time order. */
export function sortSteps(events: StepEvent[]): StepEvent[] {
  return [...events].sort((a, b) => Date.parse(a.occurred_at) - Date.parse(b.occurred_at));
}

/** Time from the first to the last step; 0 when there are fewer than two. */
export function stepsDurationMs(events: StepEvent[]): number {
  if (events.length < 2) return 0;
  const times = events.map((e) => Date.parse(e.occurred_at));
  return Math.max(...times) - Math.min(...times);
}

/** First 8 characters of an id, for a compact mono cell. */
export function shortId(id: string): string {
  return id.length > 8 ? id.slice(0, 8) : id;
}
