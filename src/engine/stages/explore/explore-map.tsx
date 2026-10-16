import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import { stageDataExplore } from '../stage-data';
import type { StageContext } from '../stage-view';
import { attachExploreInput } from './explore-input';
import { ExploreMapArt } from './explore-map-art';
import { markerSpot, START_ZOOM } from './explore-marker-spot';
import { ExploreMarkerCard } from './explore-marker-card';
import { clampPan, zoomAt, type Pan } from './explore-pan';

type Props = { ctx: StageContext; pan: Pan; bounds: { w: number; h: number } };

/** The ink map in a framed window: one numbered marker per published project, a tip card for the open one. */
export function ExploreMap({ ctx, pan, bounds }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<{ i: number; low: boolean } | null>(null);
  const copy = stageCopy(ctx.snapshot, ctx.locale, 'explore');
  const { markers } = stageDataExplore(ctx.snapshot);
  const { reducedMotion } = ctx;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const resize = new ResizeObserver(() => {
      if (el.clientWidth === 0) return; // hidden stage: wait until shown
      const first = bounds.w === 0;
      bounds.w = el.clientWidth;
      bounds.h = el.clientHeight;
      Object.assign(pan, clampPan(first ? zoomAt(pan, START_ZOOM, bounds.w / 2, bounds.h / 2) : pan, bounds));
    });
    resize.observe(el);
    const detach = attachExploreInput(el, pan, bounds, reducedMotion);
    return () => {
      resize.disconnect();
      detach();
    };
  }, [pan, bounds, reducedMotion]);

  const closeOnMap = (e: MouseEvent) => {
    if (!(e.target as Element).closest('.explore-map__marker, .explore-map__card')) setOpen(null);
  };
  const lens = { '--lens': `url(${import.meta.env.BASE_URL}art/dontlookup/cursor_lens.png)` } as CSSProperties;
  const openProject = open && ctx.snapshot.projects.find((p) => p.id === markers[open.i]?.id);
  // The card opens above a marker in the lower half of the frame and below one in the upper half.
  const openAt = (i: number) => {
    const sy = pan.y + pan.zoom * markerSpot(i, markers.length).y * bounds.h;
    setOpen({ i, low: sy > bounds.h * 0.5 });
  };
  const label = (categoryId: string) => ctx.snapshot.categories.find((c) => c.id === categoryId)?.label ?? '';

  return (
    <div className="explore-map" data-tier={ctx.tier}>
      {copy.hint ? <span className="explore-map__hint ink-pill ink-label">{copy.hint}</span> : null}
      <div ref={frame} className="explore-map__frame ink-card" data-actor-anchor="frame" style={lens} onClick={closeOnMap}>
        <div className="explore-map__world">
          <ExploreMapArt />
          {markers.map((m, i) => {
            const spot = markerSpot(i, markers.length);
            const project = ctx.snapshot.projects.find((p) => p.id === m.id);
            const style = { left: `${spot.x * 100}%`, top: `${spot.y * 100}%`, '--k': i / markers.length } as CSSProperties;
            return (
              <button
                key={m.id}
                type="button"
                tabIndex={-1}
                className="explore-map__marker"
                data-category={m.category}
                data-open={open?.i === i || undefined}
                aria-label={project?.title}
                style={style}
                onClick={() => openAt(i)}
              >
                {i + 1}
              </button>
            );
          })}
        </div>
        {openProject && open ? (
          <ExploreMarkerCard project={openProject} label={label(openProject.category_id)} spot={markerSpot(open.i, markers.length)} low={open.low} />
        ) : null}
      </div>
    </div>
  );
}
