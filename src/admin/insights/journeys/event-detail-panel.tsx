import type { LiveLogEvent } from '../enhanced-types';
import { formatDateTime, getEventDisplayName, getUserStateBadge } from '../enhanced-data';

import { liveLogText as t } from './live-log-text';

/** One event's fields as a label/value list, then its raw properties. */
export function EventDetailPanel({ event }: { event: LiveLogEvent }) {
  const state = getUserStateBadge(event.userId ? 'authenticated' : 'anonymous');
  const fields: [string, string][] = [
    [t.fieldEvent, getEventDisplayName(event.eventName)],
    [t.fieldTime, formatDateTime(event.occurredAt)],
    [t.fieldPage, event.pagePath],
    [t.fieldVisitor, event.visitorId],
    [t.fieldUser, event.userId ?? t.none],
    [t.fieldSession, event.sessionId],
    [t.fieldSessionStarted, formatDateTime(event.sessionStartedAt)],
    [t.fieldLanding, event.sessionLandingPath],
    [t.fieldDevice, event.sessionDeviceType ?? t.unknown],
    [t.fieldLocale, event.sessionLocale ?? t.unknown],
    [t.fieldSource, event.attributionSource ?? t.direct],
    [t.fieldMedium, event.attributionMedium ?? t.none],
    [t.fieldCampaign, event.attributionCampaign ?? t.none],
  ];

  return (
    <>
      <dl className="live-log__kv">
        <div className="live-log__kv-row">
          <dt>{t.fieldState}</dt>
          <dd>
            <span className={state.className}>{state.label}</span>
          </dd>
        </div>
        {fields.map(([label, value]) => (
          <div key={label} className="live-log__kv-row">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <h3 className="live-log__props">{t.properties}</h3>
      <pre className="live-log__json">{JSON.stringify(event.properties ?? {}, null, 2)}</pre>
    </>
  );
}
