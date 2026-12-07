/** Visitor timeline (`?tab=journey&visitor=`): summary, attribution, canvas timeline and sessions. */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { VisitorJourneyPayload } from '../enhanced-types';
import { fetchVisitorJourney } from '../enhanced-data';
import { shortId } from './journeys-logic';
import { VisitorJourneyCanvas } from './visitor-journey-canvas';
import { VisitorJourneySessions } from './visitor-journey-sessions';
import { VisitorJourneySummary } from './visitor-journey-summary';
import { visitorJourneyText as t } from './visitor-journey-text';
import './journeys-kv.css';
import './visitor-journey-tab.css';

export function VisitorJourneyTab() {
  const [searchParams] = useSearchParams();
  const visitorId = searchParams.get('visitor');
  const [journey, setJourney] = useState<VisitorJourneyPayload | null>(null);
  const [error, setError] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!visitorId) return;
    let cancelled = false;
    void fetchVisitorJourney(visitorId).then((result) => {
      if (cancelled) return;
      setJourney(result);
      setError(!result);
    });
    return () => {
      cancelled = true;
    };
  }, [visitorId, tick]);

  const reload = () => {
    setError(false);
    setJourney(null);
    setTick((n) => n + 1);
  };

  const back = (
    <Link className="btn btn--sm" to="/admin/insights?tab=journeys">
      {t.back}
    </Link>
  );

  if (!visitorId || error || !journey) {
    const message = !visitorId ? t.noVisitor : error ? t.error : t.loading;
    return (
      <section role="tabpanel" className="vj">
        <div className="panel-toolbar">{back}</div>
        <p className="muted" role={error ? 'alert' : undefined}>
          {message}
        </p>
        {error ? (
          <div className="adm-actions">
            <button className="btn btn--sm" type="button" onClick={reload}>
              {t.retry}
            </button>
          </div>
        ) : null}
      </section>
    );
  }

  return (
    <section role="tabpanel" className="vj">
      <div className="panel-toolbar">
        {back}
        <p className="muted">
          {journey.profile?.displayName ? <b>{journey.profile.displayName} </b> : null}
          <code title={journey.visitorId}>{shortId(journey.visitorId)}</code>{' '}
          <span className="badge">{journey.userId ? t.signedIn : t.anonymous}</span>{' '}
          {journey.merged ? <span className="badge">{t.merged}</span> : null}{' '}
          {journey.profile ? t.level(journey.profile.level, journey.profile.xpTotal) : null}
        </p>
        <button className="btn btn--sm" type="button" onClick={reload}>
          {t.refresh}
        </button>
      </div>
      <VisitorJourneySummary journey={journey} />
      <VisitorJourneyCanvas journey={journey} />
      <VisitorJourneySessions sessions={journey.sessions} />
    </section>
  );
}
