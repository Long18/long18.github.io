import type { ReactNode } from 'react';

import { StageHeadline } from './stage-headline';
import type { StageView } from './stage-view-model';

function Card({
  eyebrow,
  title,
  text,
  action,
  href,
  children,
}: {
  eyebrow: string;
  title: string;
  text: string;
  action?: string;
  href?: string;
  children?: ReactNode;
}) {
  return (
    <article className="card">
      {eyebrow ? <p className="card__eyebrow ui-label">{eyebrow}</p> : null}
      <h2 className="card__title">{title}</h2>
      {text ? <p className="card__text">{text}</p> : null}
      {children}
      {action && href ? (
        <a className="card__action" href={href}>
          {action}
        </a>
      ) : null}
    </article>
  );
}

export function StageBody({ view }: { view: StageView }) {
  if (view.kind === 'shipped') {
    return (
      <div className="content" data-place="right">
        <StageHeadline view={view} />
        <Card {...view.card} />
      </div>
    );
  }
  if (view.kind === 'stack') {
    return (
      <div className="content">
        <StageHeadline view={view} />
        <Card eyebrow={view.eyebrow} title={view.title} text={view.text}>
          <ul className="card__meta">
            {view.chips.map((chip) => (
              <li className="chip" key={chip}>
                {chip}
              </li>
            ))}
          </ul>
        </Card>
      </div>
    );
  }
  if (view.kind === 'timeline') {
    return (
      <div className="content">
        <StageHeadline view={view} />
        <ol className="entries">
          {view.entries.map((entry) => (
            <li className="entry" key={entry.when} aria-current={entry.current ? 'true' : undefined}>
              <span className="entry__when ui-label">{entry.when}</span>
              <span className="entry__what">
                <strong>{entry.title}</strong>
                {entry.detail ? <span>{entry.detail}</span> : null}
              </span>
            </li>
          ))}
        </ol>
      </div>
    );
  }
  if (view.kind === 'explore') {
    return (
      <div className="content" data-place="center">
        <StageHeadline view={view} />
        <ul className="tiles" aria-label={view.allLabel}>
          {view.tiles.map((tile) => (
            <li key={tile.slug}>
              <a className="tile" href={`/projects/${tile.slug}/`}>
                <strong>{tile.title}</strong>
                <span className="ui-label">{tile.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    );
  }
  return (
    <div className="content">
      <StageHeadline view={view} />
      <Card {...view.card} />
    </div>
  );
}
