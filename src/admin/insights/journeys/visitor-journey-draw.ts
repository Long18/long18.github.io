/** Drawing for the visitor journey canvas: sizes, colours and the grid, session and event passes. */
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent } from '../enhanced-types';
import { SCENE_COLOURS } from '../../../styles/scene-palette';
import { getEventDisplayName } from '../enhanced-data';

// Canvas dimensions
export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 600;
export const MARGIN = 60;
export const SESSION_ROW_HEIGHT = 80;
export const EVENT_RADIUS = 8;

// Colors
export const COLORS = {
  background: SCENE_COLOURS.insightsBackground,
  grid: SCENE_COLOURS.insightsRaised,
  text: SCENE_COLOURS.insightsText,
  textMuted: SCENE_COLOURS.insightsTextMuted,
  sessionLine: SCENE_COLOURS.insightsBorder,
  sessionActive: SCENE_COLOURS.insightsGreenDark,
  eventAnonymous: SCENE_COLOURS.insightsOrange,
  eventAuthenticated: SCENE_COLOURS.insightsGreen,
  eventCurrent: SCENE_COLOURS.insightsAmber,
  hoverHighlight: SCENE_COLOURS.insightsBlue,
  tooltipBg: SCENE_COLOURS.insightsSurface,
  tooltipBorder: SCENE_COLOURS.insightsBorder,
  merged: SCENE_COLOURS.insightsPurple,
};

export const getTimeRange = (journey: VisitorJourneyPayload) => {
  let min = Infinity;
  let max = -Infinity;
  journey.timeline.forEach(event => {
    const t = new Date(event.occurredAt).getTime();
    min = Math.min(min, t);
    max = Math.max(max, t);
  });
  if (min === Infinity) return null;
  return { min: min - 3_600_000, max: max + 3_600_000 };
};

export const drawGrid = (ctx: CanvasRenderingContext2D, journey: VisitorJourneyPayload) => {
  ctx.strokeStyle = COLORS.grid;
  ctx.lineWidth = 1;

  journey.sessions.forEach((_session, index) => {
    const y = MARGIN + index * SESSION_ROW_HEIGHT + SESSION_ROW_HEIGHT / 2;
    ctx.beginPath();
    ctx.moveTo(MARGIN, y);
    ctx.lineTo(CANVAS_WIDTH - MARGIN, y);
    ctx.stroke();
  });

  const timeRange = getTimeRange(journey);
  if (timeRange) {
    const { min, max } = timeRange;
    const hours = Math.ceil((max - min) / (1000 * 60 * 60));
    for (let i = 0; i <= hours; i++) {
      const time = min + i * 1000 * 60 * 60;
      const x = MARGIN + ((time - min) / (max - min)) * (CANVAS_WIDTH - 2 * MARGIN);
      ctx.beginPath();
      ctx.moveTo(x, MARGIN);
      ctx.lineTo(x, CANVAS_HEIGHT - MARGIN);
      ctx.stroke();
      ctx.fillStyle = COLORS.textMuted;
      ctx.font = '10px system-ui';
      ctx.textAlign = 'center';
      ctx.fillText(new Date(time).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), x, MARGIN - 10);
    }
  }
};

export const drawEvent = (
  ctx: CanvasRenderingContext2D,
  event: VisitorJourneyTimelineEvent,
  y: number,
  timeRange: { min: number; max: number },
  timeWidth: number
) => {
  const eventTime = new Date(event.occurredAt).getTime();
  const x = MARGIN + ((eventTime - timeRange.min) / (timeRange.max - timeRange.min)) * timeWidth;
  const isAuth = event.userState === 'authenticated';
  const color = isAuth ? COLORS.eventAuthenticated : COLORS.eventAnonymous;

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, EVENT_RADIUS, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = SCENE_COLOURS.inkWhite;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  const isKeyEvent = ['gate_passed', 'stage_completed', 'project_opened', 'auth_signin_success', 'project_shared'].includes(event.eventName);
  if (isKeyEvent) {
    ctx.fillStyle = COLORS.text;
    ctx.font = '10px system-ui';
    ctx.textAlign = 'center';
    const label = getEventDisplayName(event.eventName).split(' ')[1];
    ctx.fillText(label, x, y - EVENT_RADIUS - 8);
  }
};

export const drawSessions = (ctx: CanvasRenderingContext2D, journey: VisitorJourneyPayload) => {
  const timeRange = getTimeRange(journey);
  if (!timeRange) return;
  const { min, max } = timeRange;
  const timeWidth = CANVAS_WIDTH - 2 * MARGIN;

  journey.sessions.forEach((session, sessionIndex) => {
    const y = MARGIN + sessionIndex * SESSION_ROW_HEIGHT + SESSION_ROW_HEIGHT / 2;
    const sessionStart = new Date(session.startedAt).getTime();
    const sessionEnd = new Date(session.lastSeenAt).getTime();
    const x1 = MARGIN + ((sessionStart - min) / (max - min)) * timeWidth;
    const x2 = MARGIN + ((sessionEnd - min) / (max - min)) * timeWidth;

    ctx.strokeStyle = sessionIndex === 0 ? COLORS.sessionActive : COLORS.sessionLine;
    ctx.lineWidth = 3;
    ctx.setLineDash(sessionIndex === 0 ? [] : [5, 5]);
    ctx.beginPath();
    ctx.moveTo(x1, y);
    ctx.lineTo(x2, y);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.fillStyle = COLORS.textMuted;
    ctx.font = '11px system-ui';
    ctx.textAlign = 'left';
    ctx.fillText(
      `Session ${sessionIndex + 1} • ${new Date(session.startedAt).toLocaleDateString()} • ${session.eventCount} events`,
      MARGIN + 10,
      y - 15
    );

    const sessionEvents = journey.timeline.filter(e => e.sessionId === session.id);
    sessionEvents.forEach(event => {
      drawEvent(ctx, event, y, timeRange, timeWidth);
    });
  });
};

export const drawEventHighlight = (
  ctx: CanvasRenderingContext2D,
  event: VisitorJourneyTimelineEvent,
  journey: VisitorJourneyPayload
) => {
  const timeRange = getTimeRange(journey);
  if (!timeRange) return;
  const { min, max } = timeRange;
  const timeWidth = CANVAS_WIDTH - 2 * MARGIN;
  const eventTime = new Date(event.occurredAt).getTime();
  const x = MARGIN + ((eventTime - min) / (max - min)) * timeWidth;

  const session = journey.sessions.find(s => s.id === event.sessionId);
  if (!session) return;
  const sessionIndex = journey.sessions.indexOf(session);
  const y = MARGIN + sessionIndex * SESSION_ROW_HEIGHT + SESSION_ROW_HEIGHT / 2;

  const pulseRadius = EVENT_RADIUS + 4 + Math.sin(Date.now() / 200) * 3;
  ctx.strokeStyle = COLORS.hoverHighlight;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, pulseRadius, 0, Math.PI * 2);
  ctx.stroke();
};
