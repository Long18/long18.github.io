import type { ContentSnapshot } from '../../content/snapshot/snapshot-types';
import { translate, type Locale } from '../../i18n/messages';
import { formatPeriod } from './period';
import '../../styles/quest-log.css';

/**
 * The résumé as a quest log (D53): one glowing node per role on a line that fills yellow as it scrolls past, newest
 * first, then where it started. The dock's Résumé item lands here (`#resume`).
 */
export function QuestLog({ snapshot, locale }: { snapshot: ContentSnapshot; locale: Locale }) {
  const roles = snapshot.experience.slice().sort((a, b) => b.started_on.localeCompare(a.started_on));
  return (
    <section className="quest" id="resume" aria-labelledby="quest-title">
      <p className="label quest__eyebrow">{translate(locale, 'plain.about.questLead')}</p>
      <h2 className="quest__title" id="quest-title">{translate(locale, 'plain.about.questLog')}</h2>
      <ol className="quest__list">
        {roles.map((row) => (
          <li key={row.id} className="quest__item">
            <span className="quest__node" aria-hidden="true" />
            <article className="quest__card">
              <p className="label quest__period">{formatPeriod(row.started_on, row.ended_on, locale)}</p>
              <p className="label quest__company">{row.company}</p>
              <h3 className="quest__role">{row.role}</h3>
              {row.summary ? <p className="quest__summary">{row.summary}</p> : null}
              {row.highlights.length > 0 ? (
                <ul className="quest__highlights">
                  {row.highlights.map((line) => <li key={line}>{line}</li>)}
                </ul>
              ) : null}
              {row.tech.length > 0 ? (
                <ul className="quest__tech">
                  {row.tech.map((name) => <li key={name}>{name}</li>)}
                </ul>
              ) : null}
            </article>
          </li>
        ))}
        {snapshot.education.map((row) => (
          <li key={row.id} className="quest__item quest__item--start">
            <span className="quest__node" aria-hidden="true" />
            <article className="quest__card">
              <p className="label quest__period">{formatPeriod(row.started_on, row.ended_on, locale)}</p>
              <p className="label quest__company">{translate(locale, 'plain.about.school')}</p>
              <h3 className="quest__role">{row.school}</h3>
              <p className="quest__summary">{row.degree}</p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  );
}
