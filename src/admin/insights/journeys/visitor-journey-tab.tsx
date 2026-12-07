/**
 * Visitor Journey Tab
 * Visual timeline canvas for a specific visitor's journey
 */
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';
import { supabaseClient } from '../../supabase-client';
import { VisitorJourneyCanvas } from './visitor-journey-canvas';
import { fetchVisitorJourney, formatDateTime } from '../enhanced-data';
import type { VisitorJourneyPayload } from '../enhanced-types';
import { journeysText as t } from './journeys-text';
import './visitor-journey-tab.css';
import './visitor-journey-sessions.css';

export function VisitorJourneyTab() {
  const [searchParams] = useSearchParams();
  const visitorId = searchParams.get('visitor');
  const [journey, setJourney] = useState<VisitorJourneyPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  const refresh = useCallback(() => setTick(n => n + 1), []);

  // Handle missing visitorId or supabaseClient without effect
  if (!visitorId || !supabaseClient) {
    setError(true);
    setLoading(false);
  }

  useEffect(() => {
    if (!visitorId || !supabaseClient) return;

    let cancelled = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    fetchVisitorJourney(visitorId).then(result => {
      if (cancelled) return;
      if (result) {
        setJourney(result);
        setError(false);
      } else {
        setError(true);
      }
      setLoading(false);
    });

    return () => { cancelled = true; };
  }, [visitorId, tick]);

  if (!visitorId) {
    return (
      <section role="tabpanel" className="visitor-journey-tab">
        <div className="journey-select-prompt">
          <h3>👤 Select a Visitor</h3>
          <p>Choose a visitor from the Journeys tab to see their visual journey timeline.</p>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section role="tabpanel" className="visitor-journey-tab">
        <div className="journey-loading">
          <p className="muted">{t.loading}</p>
        </div>
      </section>
    );
  }

  if (error || !journey) {
    return (
      <section role="tabpanel" className="visitor-journey-tab">
        <div className="journey-error" role="alert">
          <p>{t.error}</p>
          <button onClick={refresh}>Retry</button>
        </div>
      </section>
    );
  }

  return (
    <section role="tabpanel" className="visitor-journey-tab">
      <div className="journey-header">
        <div className="header-info">
          <h3>🛤️ Visitor Journey</h3>
          <div className="visitor-meta">
            <span className="visitor-id">Visitor: {journey.visitorId.slice(0, 12)}…</span>
            {journey.userId && (
              <span className="user-badge">👤 {journey.userId.slice(0, 8)}…</span>
            )}
            {journey.merged && (
              <span className="merged-badge">🔀 Merged from anonymous</span>
            )}
          </div>
        </div>
        <div className="header-actions">
          <button onClick={refresh} className="btn-refresh" aria-label="Refresh">
            🔄 Refresh
          </button>
        </div>
      </div>

      {journey.profile && (
        <div className="journey-profile">
          <img src={journey.profile.avatarUrl ?? ''} alt="" className="profile-avatar" />
          <div className="profile-info">
            <strong>{journey.profile.displayName}</strong>
            <span>Level {journey.profile.level} • {journey.profile.xpTotal} XP</span>
          </div>
        </div>
      )}

      <VisitorJourneyCanvas journey={journey} />

      {/* Attribution Summary */}
      {journey.attribution && (
        <div className="journey-attribution">
          <h4>📈 Attribution</h4>
          <div className="attribution-grid">
            <div className="attribution-item">
              <label>First Touch</label>
              <span className="detail-value">
                {journey.attribution.firstUtmSource ?? 'Direct'} /
                {journey.attribution.firstUtmMedium ?? '—'} /
                {journey.attribution.firstUtmCampaign ?? '—'}
              </span>
            </div>
            <div className="attribution-item">
              <label>Last Touch</label>
              <span className="detail-value">
                {journey.attribution.lastUtmSource ?? 'Direct'} /
                {journey.attribution.lastUtmMedium ?? '—'} /
                {journey.attribution.lastUtmCampaign ?? '—'}
              </span>
            </div>
            <div className="attribution-item">
              <label>First Seen</label>
              <span className="detail-value">{journey.attribution.firstSeenAt ? formatDateTime(journey.attribution.firstSeenAt) : '—'}</span>
            </div>
            <div className="attribution-item">
              <label>Last Seen</label>
              <span className="detail-value">{journey.attribution.lastSeenAt ? formatDateTime(journey.attribution.lastSeenAt) : '—'}</span>
            </div>
          </div>
        </div>
      )}

      {/* Sessions List */}
      <div className="journey-sessions">
        <h4>📋 Sessions ({journey.sessions.length})</h4>
        <ul className="sessions-list">
          {journey.sessions.map((session, index) => (
            <li key={session.id} className="session-item">
              <span className="session-number">#{index + 1}</span>
              <span className="session-time">{formatDateTime(session.startedAt)}</span>
              <span className="session-landing" title={session.landingPath}>{session.landingPath}</span>
              <span className="session-events">{session.eventCount} events</span>
              <span className="session-device">{session.deviceType ?? '—'}</span>
              <span className="session-locale">{session.locale ?? '—'}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}