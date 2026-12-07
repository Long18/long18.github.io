/**
 * Visitor Journey Canvas
 * Visual timeline of a visitor's interactions across sessions
 */
import { useEffect, useRef, useState } from 'react';
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent, VisitorJourneySession } from '../enhanced-types';
import { getEventDisplayName } from '../enhanced-data';
import { EventTooltip, SessionTooltip, CanvasLegend } from './visitor-journey-helpers';

interface VisitorJourneyCanvasProps {
  journey: VisitorJourneyPayload | null;
  loading?: boolean;
}

export const VisitorJourneyCanvas = ({ journey, loading = false }: VisitorJourneyCanvasProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [hoveredEvent, setHoveredEvent] = useState<VisitorJourneyTimelineEvent | null>(null);
  const [hoveredSession, setHoveredSession] = useState<VisitorJourneySession | null>(null);
  const [scale, setScale] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);

  // Canvas dimensions
  const CANVAS_WIDTH = 1200;
  const CANVAS_HEIGHT = 600;
  const MARGIN = 60;
  const SESSION_ROW_HEIGHT = 80;
  const EVENT_RADIUS = 8;

  // Colors
  const COLORS = {
    background: '#0d1117',
    grid: '#21262d',
    text: '#e6edf3',
    textMuted: '#8b949e',
    sessionLine: '#30363d',
    sessionActive: '#238636',
    eventAnonymous: '#f78166',
    eventAuthenticated: '#3fb950',
    eventCurrent: '#d29922',
    hoverHighlight: '#58a6ff',
    tooltipBg: '#161b22',
    tooltipBorder: '#30363d',
    merged: '#a371f7',
  };

  const getTimeRange = (journey: VisitorJourneyPayload) => {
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

  const drawGrid = (ctx: CanvasRenderingContext2D, journey: VisitorJourneyPayload) => {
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

  const drawEvent = (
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
    ctx.strokeStyle = '#ffffff';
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

  const drawSessions = (ctx: CanvasRenderingContext2D, journey: VisitorJourneyPayload) => {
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

  const drawEventHighlight = (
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

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !journey) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = CANVAS_WIDTH * window.devicePixelRatio;
    canvas.height = CANVAS_HEIGHT * window.devicePixelRatio;
    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${CANVAS_HEIGHT}px`;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(scale, scale);

    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    drawGrid(ctx, journey);
    drawSessions(ctx, journey);

    if (hoveredEvent) {
      drawEventHighlight(ctx, hoveredEvent, journey);
    }

    ctx.restore();
  };

  useEffect(() => {
    if (!canvasRef.current || !journey) return;
    drawCanvas();
  }, [journey, scale, panX, panY, hoveredEvent, hoveredSession, drawCanvas]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!journey || !canvasRef.current) return;

    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - panX) / scale;
    const mouseY = (e.clientY - rect.top - panY) / scale;

    const timeRange = getTimeRange(journey);
    if (!timeRange) return;

    const { min, max } = timeRange;
    const timeWidth = CANVAS_WIDTH - 2 * MARGIN;

    let foundEvent: VisitorJourneyTimelineEvent | null = null;
    journey.timeline.forEach(event => {
      const eventTime = new Date(event.occurredAt).getTime();
      const x = MARGIN + ((eventTime - min) / (max - min)) * timeWidth;
      const session = journey.sessions.find(s => s.id === event.sessionId);
      if (!session) return;
      const sessionIndex = journey.sessions.indexOf(session);
      const y = MARGIN + sessionIndex * SESSION_ROW_HEIGHT + SESSION_ROW_HEIGHT / 2;

      const dist = Math.hypot(mouseX - x, mouseY - y);
      if (dist <= EVENT_RADIUS + 6) {
        foundEvent = event;
      }
    });

    setHoveredEvent(foundEvent);

    let foundSession: VisitorJourneySession | null = null;
    journey.sessions.forEach((session, index) => {
      const y = MARGIN + index * SESSION_ROW_HEIGHT + SESSION_ROW_HEIGHT / 2;
      if (Math.abs(mouseY - y) < SESSION_ROW_HEIGHT / 2) {
        foundSession = session;
      }
    });
    setHoveredSession(foundSession);
  };

  const handleMouseLeave = () => {
    setHoveredEvent(null);
    setHoveredSession(null);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    if (e.ctrlKey || e.metaKey) {
      setScale(prev => Math.max(0.5, Math.min(3, prev - e.deltaY * 0.001)));
    } else {
      setPanX(prev => prev - e.deltaX);
      setPanY(prev => prev - e.deltaY);
    }
  };

  if (loading || !journey) {
    return (
      <div className="journey-canvas-container" style={{ height: CANVAS_HEIGHT }}>
        <div className="canvas-loading">Loading visitor journey...</div>
      </div>
    );
  }

  return (
    <div className="journey-canvas-container" ref={containerRef}>
      <canvas
        ref={canvasRef}
        width={CANVAS_WIDTH}
        height={CANVAS_HEIGHT}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        onWheel={handleWheel}
        style={{
          cursor: 'crosshair',
          border: '1px solid #30363d',
          borderRadius: '6px',
          background: COLORS.background,
        }}
      />
      <div className="canvas-controls">
        <span>🖱️ Drag to pan • ⌘+Scroll to zoom • Hover events for details</span>
        <button onClick={() => { setScale(1); setPanX(0); setPanY(0); }} className="btn-reset">Reset View</button>
      </div>

      {hoveredEvent && (
        <EventTooltip event={hoveredEvent} journey={journey} />
      )}

      {hoveredSession && !hoveredEvent && (
        <SessionTooltip session={hoveredSession} />
      )}

      <CanvasLegend journey={journey} />
    </div>
  );
};