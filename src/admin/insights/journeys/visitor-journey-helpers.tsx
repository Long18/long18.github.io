/** Details of the event last hovered on the journey canvas, as a label/value list. */
import { Fragment } from 'react';
import type { VisitorJourneyPayload, VisitorJourneyTimelineEvent } from '../enhanced-types';
import { formatDateTime, getEventDisplayName } from '../enhanced-data';
import { visitorJourneyText as t } from './visitor-journey-text';

type JourneyHoverDetailProps = {
  event: VisitorJourneyTimelineEvent | null;
  journey: VisitorJourneyPayload;
};

export function JourneyHoverDetail({ event, journey }: JourneyHoverDetailProps) {
  if (!event) return <p className="muted card__sub">{t.hoverEmpty}</p>;
  const index = journey.sessions.findIndex((s) => s.id === event.sessionId);
  const fields: Array<[string, string]> = [
    [t.event, getEventDisplayName(event.eventName)],
    [t.time, formatDateTime(event.occurredAt)],
    [t.page, event.pagePath],
    [t.session, index >= 0 ? t.sessionN(index + 1) : t.none],
    [t.sinceStart, t.seconds(event.relativeSec)],
    [t.state, event.userState === 'authenticated' ? t.signedIn : t.anonymous],
  ];
  const hasProps = event.properties && Object.keys(event.properties).length > 0;

  return (
    <div aria-live="polite">
      <dl className="kv">
        {fields.map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
      {hasProps ? (
        <details>
          <summary className="kv-heading">{t.properties}</summary>
          <pre>{JSON.stringify(event.properties, null, 2)}</pre>
        </details>
      ) : null}
    </div>
  );
}
