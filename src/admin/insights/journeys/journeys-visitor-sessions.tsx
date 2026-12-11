import { Fragment } from 'react';

import { formatDateTime } from '../enhanced-data';

import { type JourneySessionRow, startedCell } from './journeys-logic';
import { journeysText as t } from './journeys-text';

type JourneysVisitorSessionsProps = {
  sessions: JourneySessionRow[];
  selectedId: string | null;
  onSelect: (id: string) => void;
};

/** One visitor's sessions under their row; a session opens its detail. */
export function JourneysVisitorSessions({ sessions, selectedId, onSelect }: JourneysVisitorSessionsProps) {
  return (
    <table className="table vgroup__sessions" aria-label={t.sessionsOf(sessions.length)}>
      <thead>
        <tr>
          <th scope="col">{t.started}</th>
          <th scope="col">{t.path}</th>
          <th scope="col">{t.source}</th>
          <th scope="col">{t.place}</th>
          <th scope="col">{t.events}</th>
        </tr>
      </thead>
      <tbody>
        {sessions.map((row) => (
          <tr
            key={row.id}
            data-row-link=""
            tabIndex={0}
            aria-selected={row.id === selectedId}
            onClick={() => onSelect(row.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') onSelect(row.id);
            }}
          >
            <td>
              <time className="muted" dateTime={row.started_at} title={formatDateTime(row.started_at)}>
                {startedCell(row.started_at)}
              </time>
            </td>
            <td>
              <span className="jpath">
                {row.path.pages.map((page, i) => (
                  <Fragment key={`${i}${page}`}>
                    {i > 0 ? (
                      <span className="jpath__sep" aria-hidden="true">
                        →
                      </span>
                    ) : null}
                    <span>{page}</span>
                  </Fragment>
                ))}
                {row.path.more ? <span className="jpath__more">{t.morePages(row.path.more)}</span> : null}
              </span>
            </td>
            <td>{row.source}</td>
            <td className="muted">
              {[row.country, row.city, row.device_type].filter(Boolean).join(' · ') || t.unknown}
            </td>
            <td className="num">{row.events}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
