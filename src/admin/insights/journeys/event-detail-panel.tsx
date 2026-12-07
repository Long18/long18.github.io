/** The live log's detail overlay for one event. */
import type { LiveLogEvent } from '../enhanced-types';
import { formatDateTime, formatRelativeTime, getEventDisplayName, getUserStateBadge } from '../enhanced-data';

export function EventDetailPanel({ event, onClose }: { event: LiveLogEvent; onClose: () => void }) {
  const { label, className } = getUserStateBadge(event.userId ? 'authenticated' : 'anonymous');

  return (
    <div className="event-detail-overlay" onClick={onClose}>
      <div className="event-detail-panel" onClick={e => e.stopPropagation()}>
        <div className="detail-header">
          <h4>{getEventDisplayName(event.eventName)}</h4>
          <button className="btn-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="detail-content">
          <div className="detail-grid">
            <div className="detail-item">
              <label>Time</label>
              <span className="detail-value">{formatDateTime(event.occurredAt)}</span>
            </div>
            <div className="detail-item">
              <label>Relative</label>
              <span className="detail-value">{formatRelativeTime(event.occurredAt)}</span>
            </div>
            <div className="detail-item">
              <label>Page</label>
              <span className="detail-value" title={event.pagePath}>{event.pagePath}</span>
            </div>
            <div className="detail-item">
              <label>Visitor ID</label>
              <span className="detail-value">{event.visitorId}</span>
            </div>
            <div className="detail-item">
              <label>User ID</label>
              <span className="detail-value">{event.userId ?? '—'}</span>
            </div>
            <div className="detail-item">
              <label>State</label>
              <span className="detail-value"><span className={`state-badge ${className}`}>{label}</span></span>
            </div>
            <div className="detail-item">
              <label>Session</label>
              <span className="detail-value">{event.sessionId}</span>
            </div>
            <div className="detail-item">
              <label>Session Started</label>
              <span className="detail-value">{formatDateTime(event.sessionStartedAt)}</span>
            </div>
            <div className="detail-item">
              <label>Landing Page</label>
              <span className="detail-value">{event.sessionLandingPath}</span>
            </div>
            <div className="detail-item">
              <label>Device</label>
              <span className="detail-value">{event.sessionDeviceType ?? 'Unknown'}</span>
            </div>
            <div className="detail-item">
              <label>Locale</label>
              <span className="detail-value">{event.sessionLocale ?? 'Unknown'}</span>
            </div>
            <div className="detail-item">
              <label>Source</label>
              <span className="detail-value">{event.attributionSource ?? 'Direct'}</span>
            </div>
            <div className="detail-item">
              <label>Medium</label>
              <span className="detail-value">{event.attributionMedium ?? '—'}</span>
            </div>
            <div className="detail-item">
              <label>Campaign</label>
              <span className="detail-value">{event.attributionCampaign ?? '—'}</span>
            </div>
          </div>

          {event.properties && Object.keys(event.properties).length > 0 && (
            <div className="detail-properties">
              <h5>Properties</h5>
              <pre>{JSON.stringify(event.properties, null, 2)}</pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}