/** Visitor timeline (`?tab=journey&visitor=`): who they are beside the story of each visit, then every session. */
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { VisitorJourneyPayload } from '../enhanced-types';
import { fetchVisitorJourney } from '../enhanced-data';
import { VisitorJourneySessions } from './visitor-journey-sessions';
import { VisitorJourneySummary } from './visitor-journey-summary';
import { SkeletonTable } from '../../kit/skeleton-table';
import { VisitorStory } from './visitor-story';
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
    const message = !visitorId ? t.noVisitor : t.error;
    return (
      <section role="tabpanel" className="vj">
        <div className="panel-toolbar">{back}</div>
        {!visitorId || error ? (
          <p className="muted" role={error ? 'alert' : undefined}>
            {message}
          </p>
        ) : (
          <SkeletonTable label={t.loading} columns={3} rows={5} />
        )}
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
        <button className="btn btn--sm" type="button" onClick={reload}>
          {t.refresh}
        </button>
      </div>
      <div className="vj-layout">
        <VisitorJourneySummary journey={journey} />
        <VisitorStory journey={journey} />
      </div>
      <VisitorJourneySessions sessions={journey.sessions} />
    </section>
  );
}
