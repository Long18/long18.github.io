import { useRef, type ReactNode } from 'react';

import { translate } from '../i18n/messages';
import { revealImage, useReveal } from '../motion';
import type { PlainPage } from './plain-page-list';

function Nav({ page }: { page: PlainPage }) {
  const prefix = page.locale === 'vi' ? '/vi' : '';
  const item = (href: string, label: string) => <a href={href}>{label}</a>;
  return (
    <p className="plain__nav">
      {item('/', translate(page.locale, 'plain.experience'))}
      {item(`${prefix}/about/`, translate(page.locale, 'hud.dock.menu.about'))}
      {item(`${prefix}/projects/`, translate(page.locale, 'hud.dock.menu.projects'))}
      {item(`${prefix}/versions/`, translate(page.locale, 'hud.dock.menu.earlierVersions'))}
    </p>
  );
}

export function PlainPageFrame({
  title,
  page,
  className,
  level,
  before,
  children,
}: {
  title: string;
  page: PlainPage;
  className?: string;
  /** Line above the title, e.g. the project number and category. */
  level?: ReactNode;
  /** Port's project top bar, rendered above the title. */
  before?: ReactNode;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // The title opens like a mask on arrival; the markup is untouched, so the page stays complete without scripts.
  useReveal(heading, (el) => revealImage(el, { duration: 0.9, settle: 1 }), [title]);
  return (
    <>
    <a className="plain__skip" href="#main">{translate(page.locale, 'plain.skipToMain')}</a>
    <main id="main" tabIndex={-1} className={className ? `plain ${className}` : 'plain'}>
      {className === 'project' || className === 'works' ? null : <Nav page={page} />}
      {before}
      {level ? <p className="level label">{level}</p> : null}
      <h1 ref={heading}>{title}</h1>
      {children}
    </main>
    </>
  );
}
