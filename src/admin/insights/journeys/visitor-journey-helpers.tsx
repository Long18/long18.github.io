/**
 * Visitor Journey Canvas Helpers
 * Tooltip and legend components for the journey canvas
 */
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent, VisitorJourneySession } from '../enhanced-types';
import { formatDateTime, getEventDisplayName, getUserStateBadge } from '../enhanced-data';

export const EventTooltip = ({ event, journey }: { event: VisitorJourneyTimelineEvent; journey: VisitorJourneyPayload }) => {
  const session = journey.sessions.find(s => s.id === event.sessionId);
  const { label, className } = getUserStateBadge(event.userState);

  return (
    <div className={`canvas-tooltip ${className}`}>
      <div className="tooltip-header">
        <span className="event-name">{getEventDisplayName(event.eventName)}</span>
        <span className="event-time">{formatDateTime(event.occurredAt)}</span>
      </div>
      <div className="tooltip-row"><strong>Page:</strong> {event.pagePath}</div>
      <div className="tooltip-row"><strong>Session:</strong> {session ? `Session ${journey.sessions.indexOf(session) + 1}` : 'Unknown'}</div>
      <div className="tooltip-row"><strong>Relative:</strong> {event.relativeSec}s after session start</div>
      <div className="tooltip-row"><strong>State:</strong> {label}</div>
      {event.properties && Object.keys(event.properties).length > 0 && (
        <details className="tooltip-properties">
          <summary>Properties</summary>
          <pre>{JSON.stringify(event.properties, null, 2)}</pre>
        </details>
      )}
    </div>
  );
};

export const SessionTooltip = ({ session }: { session: VisitorJourneySession }) => {
  return (
    <div className="canvas-tooltip">
      <div className="tooltip-header">
        <span className="event-name">📊 Session Info</span>
        <span className="event-time">{formatDateTime(session.startedAt)}</span>
      </div>
      <div className="tooltip-row"><strong>Landing:</strong> {session.landingPath}</div>
      <div className="tooltip-row"><strong>Referrer:</strong> {session.landingReferrer ?? 'Direct'}</div>
      <div className="tooltip-row"><strong>Device:</strong> {session.deviceType ?? 'Unknown'}</div>
      <div className="tooltip-row"><strong>Locale:</strong> {session.locale ?? 'Unknown'}</div>
      <div className="tooltip-row"><strong>Events:</strong> {session.eventCount}</div>
    </div>
  );
};

export const CanvasLegend = ({ journey }: { journey: VisitorJourneyPayload | null }) => {
  return (
    <div className="canvas-legend">
      <div className="legend-item">
        <span className="legend-dot" style={{ background: 'var(--scene-insights-green)' }}></span>
        <span>Authenticated</span>
      </div>
      <div className="legend-item">
        <span className="legend-dot" style={{ background: 'var(--scene-insights-orange)' }}></span>
        <span>Anonymous</span>
      </div>
      <div className="legend-item">
        <span className="legend-line" style={{ background: 'var(--scene-insights-green-dark)' }}></span>
        <span>Current Session</span>
      </div>
      <div className="legend-item">
        <span className="legend-line" style={{ background: 'var(--scene-insights-border)' }}></span>
        <span>Past Sessions</span>
      </div>
      {journey?.merged && (
        <div className="legend-item merged">
          <span className="legend-dot" style={{ background: 'var(--scene-insights-purple)' }}></span>
          <span>Merged from Anonymous</span>
        </div>
      )}
    </div>
  );
};