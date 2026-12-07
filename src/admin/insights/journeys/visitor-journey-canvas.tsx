/**
 * Visitor Journey Canvas
 * Visual timeline of a visitor's interactions across sessions
 */
import { useEffect, useRef, useState } from 'react';
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent, VisitorJourneySession } from '../enhanced-types';
import { CANVAS_HEIGHT, CANVAS_WIDTH, COLORS, drawEventHighlight, drawGrid, drawSessions, EVENT_RADIUS, getTimeRange, MARGIN, SESSION_ROW_HEIGHT } from './visitor-journey-draw';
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
          border: '1px solid var(--scene-insights-border)',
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