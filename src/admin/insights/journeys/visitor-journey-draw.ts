/** Drawing for the visitor journey canvas: sizes, the token palette, and the grid, session and event passes. */
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent } from '../enhanced-types';
import { getEventDisplayName } from '../enhanced-data';
import { visitorJourneyText as t } from './visitor-journey-text';

export const CANVAS_WIDTH = 1200;
export const MARGIN = 60;
export const SESSION_ROW_HEIGHT = 80;
export const EVENT_RADIUS = 6;
const TICKS = 6;
const KEY_EVENTS = ['gate_passed', 'stage_completed', 'project_opened', 'auth_signin_success', 'project_shared'];

/** Colours and font read from the admin tokens on the canvas element. */
export type Palette = { ink: string; muted: string; line: string; accent: string; paper: string; font: string };

export function readPalette(el: HTMLElement): Palette {
  const style = getComputedStyle(el);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    ink: token('--color-ink'),
    muted: token('--color-ink-muted'),
    line: token('--color-line'),
    accent: token('--color-accent'),
    paper: token('--color-paper'),
    font: `${style.fontSize} ${style.fontFamily}`,
  };
}

export const canvasHeight = (journey: VisitorJourneyPayload) =>
  MARGIN * 2 + Math.max(1, journey.sessions.length) * SESSION_ROW_HEIGHT;

export const rowY = (index: number) => MARGIN + index * SESSION_ROW_HEIGHT + SESSION_ROW_HEIGHT / 2;

export const getTimeRange = (journey: VisitorJourneyPayload) => {
  let min = Infinity;
  let max = -Infinity;
  journey.timeline.forEach((event) => {
    const time = new Date(event.occurredAt).getTime();
    min = Math.min(min, time);
    max = Math.max(max, time);
  });
  if (min === Infinity) return null;
  return { min: min - 3_600_000, max: max + 3_600_000 };
};

type TimeRange = { min: number; max: number };

const timeX = (time: number, range: TimeRange) =>
  MARGIN + ((time - range.min) / (range.max - range.min)) * (CANVAS_WIDTH - 2 * MARGIN);

/** Where an event's dot sits, or null when its session is not in the payload. */
export function eventPoint(event: VisitorJourneyTimelineEvent, journey: VisitorJourneyPayload, range: TimeRange) {
  const index = journey.sessions.findIndex((s) => s.id === event.sessionId);
  if (index < 0) return null;
  return { x: timeX(new Date(event.occurredAt).getTime(), range), y: rowY(index) };
}

export const drawGrid = (ctx: CanvasRenderingContext2D, journey: VisitorJourneyPayload, p: Palette) => {
  const height = canvasHeight(journey);
  ctx.strokeStyle = p.line;
  ctx.lineWidth = 1;
  const range = getTimeRange(journey);
  if (!range) return;
  const multiDay = range.max - range.min > 36 * 3_600_000;
  ctx.fillStyle = p.muted;
  ctx.font = p.font;
  ctx.textAlign = 'center';
  for (let i = 0; i <= TICKS; i++) {
    const time = range.min + ((range.max - range.min) * i) / TICKS;
    const x = timeX(time, range);
    ctx.beginPath();
    ctx.moveTo(x, MARGIN);
    ctx.lineTo(x, height - MARGIN);
    ctx.stroke();
    const date = new Date(time);
    const label = multiDay
      ? date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
      : date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    ctx.fillText(label, x, MARGIN - 12);
  }
};

export const drawSessions = (ctx: CanvasRenderingContext2D, journey: VisitorJourneyPayload, p: Palette) => {
  const range = getTimeRange(journey);
  if (!range) return;
  ctx.font = p.font;

  journey.sessions.forEach((session, index) => {
    const y = rowY(index);
    ctx.strokeStyle = p.muted;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(timeX(new Date(session.startedAt).getTime(), range), y);
    ctx.lineTo(timeX(new Date(session.lastSeenAt).getTime(), range), y);
    ctx.stroke();

    ctx.fillStyle = p.muted;
    ctx.textAlign = 'left';
    const date = new Date(session.startedAt).toLocaleDateString('en-US');
    ctx.fillText(t.sessionLabel(index + 1, date, session.eventCount), MARGIN, y - 20);
  });

  journey.timeline.forEach((event) => {
    const point = eventPoint(event, journey, range);
    if (!point) return;
    ctx.fillStyle = p.accent;
    ctx.strokeStyle = p.paper;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(point.x, point.y, EVENT_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (KEY_EVENTS.includes(event.eventName)) {
      ctx.fillStyle = p.ink;
      ctx.textAlign = 'center';
      ctx.fillText(getEventDisplayName(event.eventName), point.x, point.y + EVENT_RADIUS + 14);
    }
  });
};

export const drawEventHighlight = (
  ctx: CanvasRenderingContext2D,
  event: VisitorJourneyTimelineEvent,
  journey: VisitorJourneyPayload,
  p: Palette,
) => {
  const range = getTimeRange(journey);
  const point = range ? eventPoint(event, journey, range) : null;
  if (!point) return;
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(point.x, point.y, EVENT_RADIUS + 4, 0, Math.PI * 2);
  ctx.stroke();
};
