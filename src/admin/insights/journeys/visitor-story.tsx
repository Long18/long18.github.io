/** Visitor story: one card per visit with who (place, network, browser, source) and each step in plain words. */
import type { VisitorJourneyPayload } from '../enhanced-types';
import { formatDateTime } from '../enhanced-format';
import { VisitorStorySteps } from './visitor-story-steps';
import { buildStory, formatDuration, visitContextLine } from './visitor-story-logic';
import { visitorStoryText as t } from './visitor-story-text';
import './visitor-story.css';

export function VisitorStory({ journey }: { journey: VisitorJourneyPayload }) {
  const total = journey.sessions.length;
  return (
    <section className="card">
      <div className="card__head">
        <h2>{t.title}</h2>
      </div>
      <div className="card__body">
        <p className="card__sub muted">{t.hint}</p>
        {journey.sessions.map((session, index) => {
          const seconds = Math.max(0, Math.round((Date.parse(session.lastSeenAt) - Date.parse(session.startedAt)) / 1000));
          return (
            <article key={session.id} className="vs-visit">
              <h3 className="vs-visit__title">{t.visit(total - index, formatDateTime(session.startedAt), formatDuration(seconds))}</h3>
              <p className="vs-visit__who">{visitContextLine(session)}</p>
              <VisitorStorySteps steps={buildStory(session, journey.timeline)} />
            </article>
          );
        })}
      </div>
    </section>
  );
}
