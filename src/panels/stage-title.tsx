import { useEffect, useRef, type CSSProperties } from 'react';

import { pagePath } from '../app/page-transition';
import { usePageNavigate } from '../app/use-page-navigate';
import { glitchBands, revealImage, revealLines, scrambleTo, useReveal } from '../motion';
import { useExperienceStore } from '../store/experience-store';
import { depthOffset, DEPTH_K } from './depth-offset';
import { titleRect, titleTextWidth } from './beat-slots';
import { useViewport } from './use-viewport';
import type { StageView } from './stage-view-model';
import { SEGMENTS } from '../engine/core/segments';
import { coverLeaving } from '../engine/core/covers/cover-kind';

const NEAR_END = 0.08;
const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/** Title corner: kicker and short title top-left, the stage's one counter beside them. */
export function StageTitle({ view }: { view: StageView }) {
  const { width, height } = useViewport();
  const locale = useExperienceStore((state) => state.locale);
  const go = usePageNavigate();
  const projects = pagePath(locale, '/projects/');
  const rect = titleRect(width);
  const collapsed = view.kind === 'explore'; // the map owns the screen: the title is only the kicker
  const kicker = useRef<HTMLParagraphElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const counter = useRef<HTMLParagraphElement>(null);
  const textContainer = useRef<HTMLDivElement>(null);

  // Subscribe to snapshot for recede calculation
  const stageIndex = useExperienceStore((state) => state.snapshot.stageIndex);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  const holdProgress = useExperienceStore((state) => state.snapshot.gate?.holdProgress ?? 0);
  const phase = useExperienceStore((state) => state.snapshot.phase);

  // The kicker is scrambled and the name split on mount; both are keyed below so a new text remounts them.
  useReveal(kicker, (el) => scrambleTo(el, view.kicker, { duration: 0.7 }), [view.kicker, collapsed]);
  useReveal(name, (el) => revealLines(el, { delay: 0.1 }), [view.title, collapsed]);
  useReveal(counter, (el) => revealImage(el, { from: 'left', duration: 0.8, delay: 0.3 }), [view.counter?.label]);

  // Glitch bands during recede - reads progress from store subscriptions
  useEffect(() => {
    const container = textContainer.current;
    if (!container) return;
    const getProgress = () => {
      if (phase !== 'running') return 0;
      const segment = SEGMENTS[stageIndex];
      if (!segment || segment.end === 'explore' || coverLeaving(SEGMENTS, stageIndex) === 'cut') return 0;
      if (segment.end === 'hold') return clamp01(holdProgress);
      return clamp01((localProgress - (1 - NEAR_END)) / NEAR_END);
    };
    return glitchBands(container, getProgress, { bands: 6, shiftPx: 8 });
  }, [stageIndex, localProgress, holdProgress, phase]);

  return (
    <header className="stage-title" style={{
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        '--depth-y': `${depthOffset(rect.top + rect.height / 2, height, DEPTH_K.title)}px`,
        opacity: 'var(--title-opacity, 1)',
      } as CSSProperties}
    >
      <div ref={textContainer} className="stage-title__text" style={{ maxWidth: titleTextWidth(width) }}>
        {collapsed ? null : (
          <p key={view.kicker} ref={kicker} className="stage-title__kicker ink-label">
            {view.kicker}
          </p>
        )}
        <h1 key={view.title} ref={name} className={collapsed ? 'stage-title__kicker ink-label' : 'stage-title__name'}>
          {view.title}
        </h1>
      </div>
      {view.counter ? (
        <p ref={counter} className="stage-title__counter ink-pill ink-label">
          {view.counter.label} <strong>{view.counter.value}</strong>
        </p>
      ) : null}
      {view.kind === 'shipped' && view.allProjects ? (
        <a
          className="stage-title__all ink-pill ink-label"
          href={projects}
          data-track-id="stage-all-projects"
          data-track-event="cta_click"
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