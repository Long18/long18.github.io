import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import { translate, type Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { useXpStore } from '../../store/xp-store';

/** The enabled rules with their XP; a rule earned on this device is ticked. */
export function WaysToEarn({ locale }: { locale: Locale }) {
  const awards = useXpStore((state) => state.awards);
  const rules = loadSnapshot(locale).progression?.rules ?? [];
  if (rules.length === 0) return null;
  const earned = new Set(awards.map((award) => award.rule));
  return (
    <section className="ways">
      <h3 className="ways__title">{visitorText(locale, 'sheet.ways')}</h3>
      <ul className="ways__list">
        {rules.map((rule) => (
          <li key={rule.key} className="ways__rule" data-earned={earned.has(rule.key) ? 'true' : 'false'}>
            <span className="ways__label">{rule.label}</span>
            <span className="ways__xp">+{rule.xp} {translate(locale, 'hud.xp.unit')}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
