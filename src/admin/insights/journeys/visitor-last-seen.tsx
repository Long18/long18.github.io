import { ChevronDown } from 'runeicons-react';

import { visitorRowText as t } from './visitor-row-text';
import './visitor-row.css';

type VisitorLastSeenProps = {
  at: string;
  /** "3 days ago" or a clock time, with the full time as its title. */
  label: string;
  title: string;
  live?: boolean;
  visits: number;
  events: number;
};

/** When they were last here (or that they are here now), then how much, with the open/closed chevron. */
export function VisitorLastSeen({ at, label, title, live = false, visits, events }: VisitorLastSeenProps) {
  return (
    <span className="vseen">
      {live ? (
        <span className="vseen__live">
          <span className="vseen__pulse" aria-hidden="true" />
          {t.liveNow}
        </span>
      ) : (
        <time className="vseen__when" dateTime={at} title={title}>
          {label}
        </time>
      )}
      <span className="vseen__counts">
        {t.counts(visits, events)}
        <span className="vgroup__chev" aria-hidden="true">
          <ChevronDown />
        </span>
      </span>
    </span>
  );
}
