import type { CSSProperties } from 'react';

import { pagePath } from '../app/page-transition';
import { usePageNavigate } from '../app/use-page-navigate';
import { useExperienceStore } from '../store/experience-store';
import { depthOffset, DEPTH_K } from './depth-offset';
import { titleRect, titleTextWidth } from './beat-slots';
import { useViewport } from './use-viewport';
import type { StageView } from './stage-view-model';

/** Title corner: kicker and short title top-left, the stage's one counter beside them. */
export function StageTitle({ view }: { view: StageView }) {
  const { width, height } = useViewport();
  const locale = useExperienceStore((state) => state.locale);
  const go = usePageNavigate();
  const projects = pagePath(locale, '/projects/');
  const rect = titleRect(width);
  const collapsed = view.kind === 'explore'; // the map owns the screen: the title is only the kicker
  return (
    <header className="stage-title" style={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        '--depth-y': `${depthOffset(rect.top + rect.height / 2, height, DEPTH_K.title)}px`,
      } as CSSProperties}
    >
      <div className="stage-title__text" style={{ maxWidth: titleTextWidth(width) }}>
        {collapsed ? null : <p className="stage-title__kicker ink-label">{view.kicker}</p>}
        <h1 className={collapsed ? 'stage-title__kicker ink-label' : 'stage-title__name'}>{view.title}</h1>
      </div>
      {view.counter ? (
        <p className="stage-title__counter ink-pill ink-label">
          {view.counter.label} <strong>{view.counter.value}</strong>
        </p>
      ) : null}
      {view.kind === 'shipped' && view.allProjects ? (
        <a
          className="stage-title__all ink-pill ink-label"
          href={projects}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            go(projects);
          }}
        >
          {view.allProjects}
        </a>
      ) : null}
    </header>
  );
}
