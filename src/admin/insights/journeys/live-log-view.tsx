/**
 * Live Log View
 * Real-time tracking log for admin to see user interactions as they happen
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LiveLogEvent } from '../enhanced-types';
import { formatDateTime, formatRelativeTime, getEventDisplayName, getUserStateBadge } from '../enhanced-data';
import { fetchLiveLog } from '../enhanced-data';
import './live-log-view.css';

interface LiveLogViewProps {
  autoRefresh?: boolean;
  refreshIntervalMs?: number;
  filters?: {
    eventName?: string;
    visitorId?: string;
    userId?: string;
  };
}

export function LiveLogView({
  autoRefresh = false,
  refreshIntervalMs = 5000,
  filters = {},
}: LiveLogViewProps) {
  const [events, setEvents] = useState<LiveLogEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paused, setPaused] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<LiveLogEvent | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const refreshKeyRef = useRef(0);
  const loadingRef = useRef(true);

  const loadEvents = useCallback(async (isRefresh = false) => {
    if (!isRefresh) {
      loadingRef.current = true;
    }
    try {
      const data = await fetchLiveLog({
        limit: 200,
        offset: 0,
        ...filters,
      });
      setEvents(data);
      setTotalCount(data.length);
      setError(null);
    } catch (e) {
      setError('Failed to load live log');
      console.error('[LiveLogView] Error:', e);
    } finally {
      if (!isRefresh) {
        loadingRef.current = false;
        setLoading(false);
      }
    }
  }, [filters]);

  // Initial load
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadEvents();
  }, [loadEvents]);

  // Auto-refresh
  useEffect(() => {
    if (!autoRefresh || paused) return;
    const interval = setInterval(() => {
      refreshKeyRef.current += 1;
      loadEvents(true);
    }, refreshIntervalMs);
    return () => clearInterval(interval);
  }, [autoRefresh, paused, refreshIntervalMs, loadEvents]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        e.preventDefault();
        setPaused(prev => !prev);
      }
      if (e.key === 'r' || e.key === 'R') {
        loadEvents(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [loadEvents]);

  const handleRowClick = (event: LiveLogEvent) => {
    setSelectedEvent(event);
  };

  const handleCloseDetail = () => {
    setSelectedEvent(null);
  };

  return (
    <section className="live-log-view" role="region" aria-label="Live tracking log">
      <div className="live-log-header">
        <div className="header-left">
          <h3>📡 Live Event Log</h3>
          <span className={`status-badge ${paused ? 'paused' : 'live'}`}>
            {paused ? '⏸️ Paused' : '🔴 Live'}
          </span>
          {autoRefresh && (
            <span className="refresh-indicator">
              Auto-refresh: {Math.round(refreshIntervalMs / 1000)}s
            </span>
          )}
        </div>
        <div className="header-right">
          <div className="filter-group">
            <label htmlFor="event-filter">Event:</label>
            <select
              id="event-filter"
              value={filters.eventName ?? ''}
              onChange={e => {
                // This would need parent to update filters
                console.log('Filter event:', e.target.value);
              }}
            >
              <option value="">All Events</option>
              <option value="session_started">Session Started</option>
              <option value="page_view">Page View</option>
              <option value="gate_passed">Gate Passed</option>
              <option value="stage_entered">Stage Entered</option>
              <option value="stage_completed">Stage Completed</option>
              <option value="project_opened">Project Opened</option>
              <option value="project_try">Project Try</option>
              <option value="project_shared">Project Shared</option>
              <option value="auth_signin_success">Sign In Success</option>
              <option value="contact_submitted">Contact Submitted</option>
            </select>
          </div>
          <button
            className={`btn-toggle ${paused ? 'paused' : ''}`}
            onClick={() => setPaused(prev => !prev)}
            aria-label={paused ? 'Resume live log' : 'Pause live log'}
          >
            {paused ? '▶️ Resume' : '⏸️ Pause'}
          </button>
          <button className="btn-refresh" onClick={() => loadEvents(true)} aria-label="Refresh now">
            🔄 Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="live-log-error" role="alert">
          {error}
          <button onClick={() => loadEvents(true)}>Retry</button>
        </div>
      )}

      {loading && events.length === 0 ? (
        <div className="live-log-loading">Loading events...</div>
      ) : (
        <>
          <div className="live-log-stats">
            <span>📊 {totalCount} events shown</span>
            <span>🕐 Updated {formatRelativeTime(new Date().toISOString())}</span>
            <kbd className="shortcut-hint">Space</kbd> to pause • <kbd className="shortcut-hint">R</kbd> to refresh
          </div>

          <div className="live-log-table-container">
            <table className="live-log-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Event</th>
                  <th>Page</th>
                  <th>Visitor</th>
                  <th>State</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event, index) => (
                  <tr
                    key={event.id}
                    onClick={() => handleRowClick(event)}
                    className={index === 0 ? 'newest' : ''}
                    data-user-state={event.userId ? 'authenticated' : 'anonymous'}
                  >
                    <td className="col-time" title={formatDateTime(event.occurredAt)}>
                      {formatRelativeTime(event.occurredAt)}
                    </td>
                    <td className="col-event">
                      <span className="event-name">{getEventDisplayName(event.eventName)}</span>
                    </td>
                    <td className="col-page" title={event.pagePath}>
                      {event.pagePath}
                    </td>
                    <td className="col-visitor">
                      <span className="visitor-id">{event.visitorId.slice(0, 8)}…</span>
                      {event.userId && <span className="user-id" title={event.userId}>👤 {event.userId.slice(0, 8)}…</span>}
                    </td>
                    <td className="col-state">
                      <span className={`state-badge ${event.userId ? 'authenticated' : 'anonymous'}`}>
                        {event.userId ? '👤 Auth' : '👻 Anon'}
                      </span>
                    </td>
                    <td className="col-source">
                      {event.attributionSource ? (
                        <>
                          <span className="source-badge">{event.attributionSource}</span>
                          {event.attributionMedium && <span className="medium-badge">{event.attributionMedium}</span>}
                        </>
                      ) : (
                        <span className="direct-badge">Direct</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {events.length === 0 && (
              <div className="live-log-empty">No events in this time range</div>
            )}
          </div>
        </>
      )}

      {/* Event Detail Panel */}
      {selectedEvent && (
        <EventDetailPanel event={selectedEvent} onClose={handleCloseDetail} />
      )}
    </section>
  );
}

function EventDetailPanel({ event, onClose }: { event: LiveLogEvent; onClose: () => void }) {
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