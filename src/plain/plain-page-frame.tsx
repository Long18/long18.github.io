import { useRef, type ReactNode } from 'react';

import { translate } from '../i18n/messages';
import { revealImage, useReveal } from '../motion';
import type { PlainPage } from './plain-page-list';
import '../styles/zero-page.css';
import '../styles/zero-page-ink.css';

export function PlainPageFrame({
  title,
  page,
  className,
  level,
  before,
  hud,
  children,
}: {
  title: string;
  page: PlainPage;
  /** `zero` draws the page as a dark scene of the experience (D53, `zero-page.css`). */
  className?: string;
  /** Line above the title, e.g. the project number and category. */
  level?: ReactNode;
  /** Port's project top bar, rendered above the title. */
  before?: ReactNode;
  /** The experience's HUD (`PlainHud`), drawn over the page outside the main landmark. */
  hud?: ReactNode;
  children: ReactNode;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  // The title opens like a mask on arrival; the markup is untouched, so the page stays complete without scripts.
  useReveal(heading, (el) => revealImage(el, { duration: 0.9, settle: 1 }), [title]);
  return (
    <>
    <a className="plain__skip" href="#main">{translate(page.locale, 'plain.skipToMain')}</a>
    {hud}
    <main id="main" tabIndex={-1} className={className ? `plain ${className}` : 'plain'}>
      {before}
      {level ? <p className="level label">{level}</p> : null}
      <h1 ref={heading}>{title}</h1>
      {children}
    </main>
    </>
  );
}
