/** Who this visitor is: identity on top, then the facts as label and value, like a profile column. */
import { Fragment } from 'react';

import { PersonAvatar } from '../../../panels/visitor/person-avatar';
import { identityEmail, identityName } from '../visitor-identities';
import type { VisitorJourneyPayload } from '../enhanced-types';
import { formatDateTime, formatRelativeTime } from '../enhanced-data';
import { shortId } from './journeys-logic';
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
  const name =
    identityName(journey.identity)?.trim() ||
    journey.profile?.displayName?.trim() ||
    (journey.userId ? t.signedIn : t.anonymousVisitor);
  const seen = (iso: string | null) => (iso ? `${formatRelativeTime(iso)} · ${formatDateTime(iso)}` : t.none);

  const facts: Array<[string, string]> = [
    [t.sessions, String(journey.sessions.length)],
    [t.events, String(events)],
    [t.firstSeen, seen(firstSeen)],
    [t.lastSeen, seen(lastSeen)],
    ...(journey.profile ? [[t.levelLabel, t.level(journey.profile.level, journey.profile.xpTotal)] as [string, string]] : []),
    ...(a
      ? ([
          [t.firstTouch, touch(a.firstUtmSource, a.firstUtmMedium, a.firstUtmCampaign)],
          [t.lastTouch, touch(a.lastUtmSource, a.lastUtmMedium, a.lastUtmCampaign)],
          [t.firstReferrer, a.firstReferrer ?? t.direct],
          [t.firstLanding, a.firstLandingPath ?? t.none],
        ] as Array<[string, string]>)
      : []),
  ];

  return (
    <section className="card vj-profile" aria-label={t.summaryAria}>
      <div className="vj-profile__who">
        <PersonAvatar
          name={name}
          url={journey.identity?.avatarUrl ?? null}
          className={journey.userId ? 'avatar' : 'avatar avatar--anon'}
        />
        <div>
          <h2>{name}</h2>
          {identityEmail(journey.identity) ? <p className="muted">{identityEmail(journey.identity)}</p> : null}
          <p className="muted">
            <code title={journey.visitorId}>{shortId(journey.visitorId)}</code> ·{' '}
            {journey.userId ? t.signedIn : t.anonymous}
            {journey.merged ? ` · ${t.merged}` : ''}
          </p>
        </div>
      </div>
      <dl className="kv vj-profile__facts">
        {facts.map(([label, value]) => (
          <Fragment key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </Fragment>
        ))}
      </dl>
    </section>
  );
}
