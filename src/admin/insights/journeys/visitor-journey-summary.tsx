/** Visitor summary: session and event counts, first and last seen, and the attribution list. */
import { Fragment } from 'react';
import type { VisitorJourneyPayload } from '../enhanced-types';
import { formatDateTime, formatRelativeTime } from '../enhanced-data';
import { visitorJourneyText as t } from './visitor-journey-text';

type VisitorJourneySummaryProps = {
  journey: VisitorJourneyPayload;
};

const touch = (...parts: Array<string | null>) => parts.filter(Boolean).join(' / ') || t.direct;

export function VisitorJourneySummary({ journey }: VisitorJourneySummaryProps) {
  const a = journey.attribution;
  const starts = journey.sessions.map((s) => s.startedAt).sort();
  const firstSeen = a?.firstSeenAt ?? starts[0] ?? null;
  const lastSeen = a?.lastSeenAt ?? journey.sessions.map((s) => s.lastSeenAt).sort().at(-1) ?? null;
  const events = journey.sessions.reduce((sum, s) => sum + s.eventCount, 0);

  const metrics: Array<[string, string, string | undefined]> = [
    [t.sessions, String(journey.sessions.length), undefined],
    [t.events, String(events), undefined],
    [t.firstSeen, firstSeen ? formatRelativeTime(firstSeen) : t.none, firstSeen ? formatDateTime(firstSeen) : undefined],
    [t.lastSeen, lastSeen ? formatRelativeTime(lastSeen) : t.none, lastSeen ? formatDateTime(lastSeen) : undefined],
  ];

  const fields: Array<[string, string]> = a
    ? [
        [t.firstTouch, touch(a.firstUtmSource, a.firstUtmMedium, a.firstUtmCampaign)],
        [t.lastTouch, touch(a.lastUtmSource, a.lastUtmMedium, a.lastUtmCampaign)],
        [t.firstReferrer, a.firstReferrer ?? t.direct],
        [t.firstLanding, a.firstLandingPath ?? t.none],
      ]
    : [];

  return (
    <>
      <div className="metrics vj-metrics" role="region" aria-label={t.summaryAria}>
        {metrics.map(([label, value, title]) => (
          <div key={label} className="card metric">
            <span className="metric__label">{label}</span>
            <span className="metric__value" title={title}>
              {value}
            </span>
          </div>
        ))}
      </div>
      {fields.length > 0 ? (
        <section className="card">
          <div className="card__head">
            <h2>{t.attribution}</h2>
          </div>
          <div className="card__body">
            <dl className="kv">
              {fields.map(([label, value]) => (
                <Fragment key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </Fragment>
              ))}
            </dl>
          </div>
        </section>
      ) : null}
    </>
  );
}
