/**
 * Live Log View
 * Real-time tracking log for admin to see user interactions as they happen
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { LiveLogEvent } from '../enhanced-types';
import { formatRelativeTime } from '../enhanced-data';
import { fetchLiveLog } from '../enhanced-data';
import { EventDetailPanel } from './event-detail-panel';
import { LiveLogTable } from './live-log-table';
import './live-log-view.css';
import './live-log-table.css';
import './live-log-detail.css';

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

          <LiveLogTable events={events} onRowClick={handleRowClick} />
        </>
      )}

      {/* Event Detail Panel */}
      {selectedEvent && (
        <EventDetailPanel event={selectedEvent} onClose={handleCloseDetail} />
      )}
    </section>
  );
}
