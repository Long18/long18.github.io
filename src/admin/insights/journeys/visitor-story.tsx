/** Visitor story: one block per visit, its date in a gutter, who (place, network, browser, source) and each step in words. */
import type { VisitorJourneyPayload, VisitorJourneySession } from '../enhanced-types';
import { VisitorStorySteps } from './visitor-story-steps';
import { buildStory, daysAgo, formatDuration, visitContextLine } from './visitor-story-logic';
import { visitorStoryText as t } from './visitor-story-text';
import './visitor-story.css';

function dayLine(iso: string): string {
  const ago = daysAgo(iso);
  if (ago === 0) return t.today;
  if (ago === 1) return t.yesterday;
  return new Date(iso).toLocaleDateString('en-US', { weekday: 'short', month: 'short' });
}

function VisitGutter({ session, n }: { session: VisitorJourneySession; n: number }) {
  const start = new Date(session.startedAt);
  const seconds = Math.max(0, Math.round((Date.parse(session.lastSeenAt) - start.getTime()) / 1000));
  return (
    <div className="vs-visit__gutter">
      <b className="vs-visit__day">{start.getDate()}</b>
      <span>{dayLine(session.startedAt)}</span>
      <time dateTime={session.startedAt}>{start.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</time>
      <span className="muted">{t.visitNumber(n)}</span>
      <span className="muted">{t.lasted(formatDuration(seconds))}</span>
    </div>
  );
}

export function VisitorStory({ journey }: { journey: VisitorJourneyPayload }) {
  const total = journey.sessions.length;
  return (
    <section className="card">
      <div className="card__head">
        <div>
          <h2>{t.title}</h2>
          <p className="card__sub muted">{t.hint}</p>
        </div>
      </div>
      {journey.sessions.map((session, index) => (
        <article key={session.id} className="vs-visit" aria-label={t.visitAria(total - index)}>
          <VisitGutter session={session} n={total - index} />
          <div className="vs-visit__main">
            <p className="vs-visit__who">{visitContextLine(session)}</p>
            <VisitorStorySteps steps={buildStory(session, journey.timeline)} />
          </div>
        </article>
      ))}
    </section>
  );
}
