/** Turns a session's raw events into readable steps: what the visitor did, in order, and how long each lasted. */
import type { VisitorJourneySession, VisitorJourneyTimelineEvent } from '../enhanced-types';
import { getEventDisplayName } from '../enhanced-format';
import { visitorStoryText as t } from './visitor-story-text';

export type StoryStep = {
  key: string;
  offsetSec: number;
  label: string;
  /** Time until the next step, or until the session was last seen; null when unknown. */
  dwellSec: number | null;
  kind: 'stage' | 'project' | 'link' | 'left' | 'other';
  properties: Record<string, unknown>;
};

/** Noise the session header already says, or the next step repeats. */
const SKIPPED = new Set(['session_started', 'stage_completed']);

const str = (value: unknown) => (typeof value === 'string' && value ? value : null);

/** `/projects/my-game/` → `project my-game`; the home path reads as home; other paths stay as they are. */
export function pageLabel(path: string): string {
  const project = /^\/(?:vi\/)?projects\/([^/]+)\/?$/.exec(path);
  if (project) return t.project(project[1]);
  return path === '/' || path === '/vi/' ? t.home : path;
}

function stepFor(event: VisitorJourneyTimelineEvent): Pick<StoryStep, 'label' | 'kind'> {
  const p = event.properties ?? {};
  switch (event.eventName) {
    case 'page_view':
      return { label: t.opened(pageLabel(event.pagePath)), kind: /\/projects\/[^/]+/.test(event.pagePath) ? 'project' : 'other' };
    case 'stage_entered':
      return { label: t.stage(str(p.stage) ?? '?'), kind: 'stage' };
    case 'stage_jumped':
      return { label: t.jumped(str(p.to_stage) ?? '?'), kind: 'stage' };
    case 'gate_passed':
      return { label: t.gate, kind: 'stage' };
    case 'project_opened':
    case 'project_quick_look_opened':
      return { label: t.projectOpened(str(p.project_id) ?? '?', event.eventName === 'project_quick_look_opened'), kind: 'project' };
    case 'project_section_viewed':
      return { label: t.section(str(p.section) ?? '?'), kind: 'project' };
    case 'project_link_clicked':
      return { label: t.link(str(p.kind) ?? 'link', str(p.project_id), str(p.link_host)), kind: 'link' };
    case 'contact_opened':
      return { label: t.contact, kind: 'link' };
    case 'page_left':
      return {
        label:
          typeof p.stage_progress === 'number'
            ? t.leftStage(str(p.stage) ?? '?', p.stage_progress)
            : t.leftPage(pageLabel(event.pagePath), typeof p.scroll_pct === 'number' ? p.scroll_pct : null),
        kind: 'left',
      };
    default:
      return { label: getEventDisplayName(event.eventName), kind: 'other' };
  }
}

/** Steps of one session, oldest first. Repeats of the same step in a row collapse into one. */
export function buildStory(session: VisitorJourneySession, timeline: VisitorJourneyTimelineEvent[]): StoryStep[] {
  const start = new Date(session.startedAt).getTime();
  const steps: (StoryStep & { at: number })[] = [];
  for (const event of timeline) {
    if (event.sessionId !== session.id || SKIPPED.has(event.eventName)) continue;
    const at = new Date(event.occurredAt).getTime();
    const step = stepFor(event);
    if (steps.at(-1)?.label === step.label) continue;
    steps.push({
      ...step,
      key: `${event.occurredAt}-${steps.length}`,
      at,
      offsetSec: Math.max(0, Math.round((at - start) / 1000)),
      dwellSec: null,
      properties: event.properties ?? {},
    });
  }
  const end = new Date(session.lastSeenAt).getTime();
  return steps.map(({ at, ...step }, i) => {
    const next = i + 1 < steps.length ? steps[i + 1].at : end;
    return { ...step, dwellSec: step.kind === 'left' || next <= at ? null : Math.round((next - at) / 1000) };
  });
}

/** 75 → `1m 15s`. */
export function formatDuration(sec: number): string {
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  if (m < 60) return sec % 60 ? `${m}m ${sec % 60}s` : `${m}m`;
  return `${Math.floor(m / 60)}h ${m % 60}m`;
}

const SOURCES: [RegExp, string][] = [
  [/linkedin|lnkd\.in/, 'LinkedIn'],
  [/github/, 'GitHub'],
  [/google\./, 'Google'],
  [/facebook|fb\.|messenger/, 'Facebook'],
  [/zalo/, 'Zalo'],
  [/t\.co$|twitter|x\.com/, 'X'],
  [/bing\./, 'Bing'],
  [/itch\.io/, 'itch.io'],
];

/** Where the visit came from: UTM source first, then the referrer's site, else direct. */
export function visitSource(session: Pick<VisitorJourneySession, 'landingReferrer' | 'entryLink'>): string {
  const utm = /[?&]utm_source=([^&#]+)/.exec(session.entryLink ?? '')?.[1];
  if (utm) return decodeURIComponent(utm);
  if (!session.landingReferrer) return t.direct;
  let host: string;
  try {
    host = new URL(session.landingReferrer).hostname.replace(/^www\./, '');
  } catch {
    return session.landingReferrer;
  }
  return SOURCES.find(([re]) => re.test(host))?.[1] ?? host;
}

/** `Hanoi, Vietnam · Viettel · Safari on iOS · mobile 390x844 · from LinkedIn`, skipping what is unknown. */
export function visitContextLine(session: VisitorJourneySession): string {
  const place = [session.city, session.country].filter(Boolean).join(', ') || session.timezone;
  const browser = session.browser && session.os ? t.on(session.browser, session.os) : session.browser ?? session.os;
  const device = [session.deviceModel, session.deviceType, session.viewport].filter(Boolean).join(' ');
  return [place, session.networkOrg, browser, device, t.from(visitSource(session))].filter(Boolean).join(' · ');
}

/** How many local calendar days ago `iso` was (0 today, 1 yesterday); null when it is not a date. */
export function daysAgo(iso: string, now = new Date()): number | null {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return null;
  const a = new Date(then.getFullYear(), then.getMonth(), then.getDate());
  const b = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}
