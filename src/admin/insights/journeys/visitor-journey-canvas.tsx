/** Visitor journey canvas: one row per session, one accent dot per event, colours from the admin tokens. */
import { useEffect, useRef, useState } from 'react';
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent } from '../enhanced-types';
import {
  CANVAS_WIDTH,
  canvasHeight,
  drawEventHighlight,
  drawGrid,
  drawSessions,
  EVENT_RADIUS,
  eventPoint,
  getTimeRange,
  readPalette,
} from './visitor-journey-draw';
import { JourneyHoverDetail } from './visitor-journey-helpers';
import { visitorJourneyText as t } from './visitor-journey-text';
import './visitor-journey-canvas.css';

type VisitorJourneyCanvasProps = {
  journey: VisitorJourneyPayload;
};

export function VisitorJourneyCanvas({ journey }: VisitorJourneyCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoveredEvent, setHoveredEvent] = useState<VisitorJourneyTimelineEvent | null>(null);
  const [scale, setScale] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const height = canvasHeight(journey);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const palette = readPalette(canvas);
    const dpr = window.devicePixelRatio;
    canvas.width = CANVAS_WIDTH * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${CANVAS_WIDTH}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);
    ctx.fillStyle = palette.paper;
    ctx.fillRect(0, 0, CANVAS_WIDTH, height);
    ctx.save();
    ctx.translate(panX, panY);
    ctx.scale(scale, scale);
    drawGrid(ctx, journey, palette);
    drawSessions(ctx, journey, palette);
    if (hoveredEvent) drawEventHighlight(ctx, hoveredEvent, journey, palette);
    ctx.restore();
  }, [journey, height, scale, panX, panY, hoveredEvent]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const range = getTimeRange(journey);
    if (!range || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const mouseX = (e.clientX - rect.left - panX) / scale;
    const mouseY = (e.clientY - rect.top - panY) / scale;
    const found = journey.timeline.find((event) => {
      const point = eventPoint(event, journey, range);
      return point !== null && Math.hypot(mouseX - point.x, mouseY - point.y) <= EVENT_RADIUS + 6;
    });
    // The last hovered event stays shown so its properties can be opened below the canvas.
    if (found) setHoveredEvent(found);
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    if (e.ctrlKey || e.metaKey) {
      setScale((prev) => Math.max(0.5, Math.min(3, prev - e.deltaY * 0.001)));
    } else {
      setPanX((prev) => prev - e.deltaX);
      setPanY((prev) => prev - e.deltaY);
    }
  };

  return (
    <section className="card">
      <div className="card__head">
        <h2>{t.timeline}</h2>
        <button
          className="btn btn--sm"
          type="button"
          onClick={() => {
            setScale(1);
            setPanX(0);
            setPanY(0);
          }}
        >
          {t.resetView}
        </button>
      </div>
      <div className="card__body">
        <p className="card__sub muted">{t.canvasHint}</p>
        <div className="vj-canvas">
          <canvas
            ref={canvasRef}
            role="img"
            aria-label={t.canvasAria}
            width={CANVAS_WIDTH}
            height={height}
            onMouseMove={handleMouseMove}
            onWheel={handleWheel}
          />
        </div>
        <JourneyHoverDetail event={hoveredEvent} journey={journey} />
      </div>
    </section>
  );
}
