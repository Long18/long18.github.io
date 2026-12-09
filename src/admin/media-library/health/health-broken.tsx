import { Link } from 'react-router';

import { healthText } from './health-text';
import type { BrokenLine } from './use-media-health';

const t = healthText.broken;

/** References that will render an empty slot. */
export function HealthBroken({ lines }: { lines: BrokenLine[] }) {
  return (
    <section className="card mlib-health__card" aria-labelledby="mlib-health-broken">
      <div className="card__head">
        <h3 id="mlib-health-broken">
          {t.title} <span className="mlib-rail__count">{lines.length}</span>
        </h3>
      </div>
      <p className="card__body muted">{t.intro}</p>
      {lines.length === 0 ? (
        <p className="mlib-empty">{t.empty}</p>
      ) : (
        <table className="table mlib-table">
          <thead>
            <tr>
              <th>{t.columns.place}</th>
              <th>{t.columns.field}</th>
              <th>{t.columns.key}</th>
              <th>{t.columns.reason}</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((line) => (
              <tr key={line.key}>
                <td>{line.href ? <Link to={line.href}>{line.label}</Link> : line.label}</td>
                <td>{line.field}</td>
                <td className="mlib-health__key">{line.storageKey}</td>
                <td>
                  <span className={line.reason === 'missing' ? 'badge badge--warn' : 'badge'}>{t.reasons[line.reason]}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
