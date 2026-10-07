import { healthText as t } from './health-text';

type HealthSilentViewProps = {
  names: string[];
};

export function HealthSilentView({ names }: HealthSilentViewProps) {
  return (
    <section className="card" style={{ marginTop: 'var(--space-3)' }}>
      <div className="card__head">
        <h2>{t.silentTitle}</h2>
      </div>
      <div className="card__body">
        {names.length === 0 ? (
          <p className="muted">{t.emptySilent}</p>
        ) : (
          <ul className="chips">
            {names.map((name) => (
              <li key={name}>
                <code>{name}</code>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}