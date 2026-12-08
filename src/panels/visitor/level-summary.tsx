import type { CSSProperties } from 'react';

import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import type { Locale } from '../../i18n/messages';
import { visitorText } from '../../i18n/visitor-messages';
import { levelFor } from '../../progression/level-for';

/** The level an XP total reaches, a bar to the next level, and how far that is. */
export function LevelSummary({ locale, xp }: { locale: Locale; xp: number }) {
  const levels = loadSnapshot(locale).progression?.levels ?? [];
  const { current, next, share } = levelFor(levels, xp);
  if (!current) return null;
  return (
    <div className="level-summary">
      <p className="level-summary__level">
        {visitorText(locale, 'sheet.level', { level: String(current.level), title: current.title })}
      </p>
      <div
        className="level-summary__bar"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(share * 100)}
        aria-label={current.title}
        style={{ '--share': share } as CSSProperties}
      />
      <p className="level-summary__next">
        {next
          ? visitorText(locale, 'sheet.next', { xp: String(next.xp_required - xp), title: next.title })
          : visitorText(locale, 'sheet.max')}
      </p>
    </div>
  );
}
