import { pagePath } from '../app/page-transition';
import { usePageNavigate } from '../app/use-page-navigate';
import type { Locale } from '../i18n/messages';

type ProjectsLinkProps = { locale: Locale; label: string; trackId: string };

/** The experience's way to `/projects/` (D37): one glass pill on Shipped and Explore, opened with the page transition. */
export function ProjectsLink({ locale, label, trackId }: ProjectsLinkProps) {
  const go = usePageNavigate();
  const href = pagePath(locale, '/projects/');
  return (
    <a
      className="stage-bar__link"
      href={href}
      data-track-id={trackId}
      data-track-event="cta_click"
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
        event.preventDefault();
        go(href);
      }}
    >
      {label}
      <span className="stage-bar__arrow" aria-hidden="true">
        →
      </span>
    </a>
  );
}
