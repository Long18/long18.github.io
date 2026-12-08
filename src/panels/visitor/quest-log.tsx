import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import { formatDate } from '../../i18n/format';
import { translate, type Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import type { VisitorAward } from '../../visitor/visitor-auth-api';

/** Every award on the account, newest first: date, rule label (and what it was for), XP. */
export function QuestLog({ locale, awards }: { locale: Locale; awards: VisitorAward[] | null | 'error' }) {
  const rules = loadSnapshot(locale).progression?.rules ?? [];
  const title = visitorText(locale, 'me.log');
  let body;
  if (awards === null) body = <p className="quest-log__note">{visitorText(locale, 'me.loading')}</p>;
  else if (awards === 'error') body = <p className="quest-log__note">{visitorText(locale, 'me.logError')}</p>;
  else if (awards.length === 0) body = <p className="quest-log__note">{visitorText(locale, 'me.logEmpty')}</p>;
  else
    body = (
      <ul className="quest-log__list" aria-label={title}>
        {[...awards].sort((a, b) => b.awarded_at.localeCompare(a.awarded_at)).map((award) => {
          const label = rules.find((rule) => rule.key === award.rule_key)?.label ?? award.rule_key;
          return (
            <li key={`${award.rule_key}:${award.subject_key}`} className="quest-log__row">
              <time className="quest-log__date" dateTime={award.awarded_at}>
                {formatDate(new Date(award.awarded_at), locale)}
              </time>
              <span className="quest-log__label">
                {award.subject_key === 'once' ? label : `${label} · ${award.subject_key}`}
              </span>
              <span className="quest-log__xp">
                +{award.xp} {translate(locale, 'hud.xp.unit')}
              </span>
            </li>
          );
        })}
      </ul>
    );
  return (
    <section className="quest-log">
      <h2 className="quest-log__title">{title}</h2>
      {body}
    </section>
  );
}
