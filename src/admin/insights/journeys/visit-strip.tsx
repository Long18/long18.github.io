import { formatDateTime } from '../enhanced-data';

import { type StripVisit, visitStrip } from './visit-strip-logic';
import { visitorRowText as t } from './visitor-row-text';
import './visitor-row.css';

type VisitStripProps = {
  visits: StripVisit[];
  now: number;
  windowMs: number;
  /** "30 days", "24 hours": the left end of the axis and the spoken summary. */
  windowLabel: string;
  /** Right end of the axis; "Today" unless the window is shorter than a day. */
  endLabel?: string;
};

/** One dot per visit along the window, sized by its events; the newest in the accent. */
export function VisitStrip({ visits, now, windowMs, windowLabel, endLabel = t.today }: VisitStripProps) {
  const { dots, earlier } = visitStrip(visits, now, windowMs);
  return (
    <span className="vstrip" role="img" aria-label={t.stripAria(dots.length, windowLabel)}>
      <span className="vstrip__track">
        {dots.map((dot) => (
          <span
            key={dot.id}
            className={dot.newest ? 'vstrip__dot vstrip__dot--newest' : 'vstrip__dot'}
            style={{ left: `${dot.left}%`, width: dot.size, height: dot.size }}
            title={t.dotTitle(formatDateTime(dot.at), dot.events)}
          />
        ))}
      </span>
      <span className="vstrip__axis" aria-hidden="true">
        <span>{earlier ? t.earlier(earlier) : windowLabel}</span>
        <span>{endLabel}</span>
      </span>
    </span>
  );
}
