import { useCallback, useEffect, useRef, useState } from 'react';

import { explorePinUvFromIndex } from '../../../content/explore-map-pin-layout';
import { stageCopy } from '../../../content/stage-copy';
import { pickExplorePin } from '../../world/sets/explore/explore-pick';
import { explorePinScreenPx } from '../../world/sets/explore/explore-pin-project';
import { pinBoardY, pinScaleAt, PIN_FOOT_GUESS } from '../../world/sets/explore/explore-pin-scale';
import { uvToWorld } from '../../world/sets/explore/explore-map-uv';
import type { StageContext } from '../stage-view';
import { attachExploreInput } from './explore-input';
import { exploreOpenPinRef } from './explore-open-pin';
import { ExploreMarkerCard } from './explore-marker-card';
import { clampPan, type Pan } from './explore-pan';
import { START_ZOOM } from './explore-marker-spot';

type Shot = import('../../world/camera-shot').CameraShot;

/** Screen px of a pin's board, where its card and the fidelity click aim. */
function boardPx(x: number, z: number, shot: Shot, bounds: { w: number; h: number }) {
  const k = pinScaleAt(shot, bounds, x, PIN_FOOT_GUESS, z);
  return explorePinScreenPx(x, z, shot, bounds, pinBoardY(PIN_FOOT_GUESS, k));
}

type Props = { ctx: StageContext; pan: Pan; bounds: { w: number; h: number }; shot: import('../../world/camera-shot').CameraShot };

/** Full-viewport pan/zoom input over the 3D map; DOM card for the picked pin. */
export function ExploreMap({ ctx, pan, bounds, shot }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [screen, setScreen] = useState({ x: 0, y: 0 });
  const copy = stageCopy(ctx.snapshot, ctx.locale, 'explore');
  const { reducedMotion } = ctx;

  const pickAt = useCallback(
    (clientX: number, clientY: number) => {
      const w = Math.max(1, bounds.w);
      const h = Math.max(1, bounds.h);
      const ndcX = (clientX / w) * 2 - 1;
      const ndcY = -((clientY / h) * 2 - 1);
      const id = pickExplorePin(ndcX, ndcY);
      setOpenId(id ?? null);
    },
    [bounds.h, bounds.w],
  );

  // eslint-disable-next-line react-hooks/immutability -- bounds is a shared ref with exploreStage.update
  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const box = bounds;
    const resize = new ResizeObserver(() => {
      box.w = window.innerWidth;
      box.h = window.innerHeight;
      if (pan.zoom === START_ZOOM && pan.x === 0 && pan.y === 0) {
        Object.assign(pan, clampPan(pan, box, pan));
      }
    });
    resize.observe(el);
    /* eslint-disable react-hooks/immutability -- shared viewport ref */
    box.w = window.innerWidth;
    box.h = window.innerHeight;
    /* eslint-enable react-hooks/immutability */
    const detach = attachExploreInput(el, pan, box, reducedMotion, pickAt);
    return () => {
      resize.disconnect();
      detach();
    };
  }, [pan, bounds, reducedMotion, pickAt]);

  useEffect(() => {
    if (!openId) {
      exploreOpenPinRef.world = null;
      return;
    }
    const pin = ctx.snapshot.explorePins.find((p) => p.project_id === openId);
    const u = pin?.u ?? 0.5;
    const v = pin?.v ?? 0.5;
    const world = uvToWorld(u, v);
    exploreOpenPinRef.world = world;
    let frame = 0;
    const tick = () => {
      exploreOpenPinRef.world = world;
      setScreen(boardPx(world.x, world.z, shot, bounds));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      exploreOpenPinRef.world = null;
    };
  }, [openId, ctx.snapshot.explorePins, shot, bounds]);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const fallback = explorePinUvFromIndex(0);
    const pins = ctx.snapshot.explorePins;
    let frame = 0;
    const tick = () => {
      if (bounds.w >= 1 && bounds.h >= 1) {
        const pin = pins[0] ?? { u: fallback.u, v: fallback.v };
        const world = uvToWorld(pin.u, pin.v);
        const pt = boardPx(world.x, world.z, shot, bounds);
        if (Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          el.setAttribute('data-fidelity-pin-x', String(Math.round(pt.x)));
          el.setAttribute('data-fidelity-pin-y', String(Math.round(pt.y)));
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ctx.snapshot.explorePins, shot, bounds]);

  const project =
    openId && ctx.snapshot.projects.find((p) => p.id === openId && p.published);
  const category =
    project && ctx.snapshot.categories.find((c) => c.id === project.category_id)?.label;
  const low = screen.y > bounds.h * 0.5;
  const openLabel = ctx.snapshot.siteText['stage.shipped.action'] ?? 'Open the project';

  return (
    <div className="explore-map" data-tier={ctx.tier}>
      {copy.hint && !project ? <span className="explore-map__hint ink-pill ink-label">{copy.hint}</span> : null}
      <div ref={layer} className="explore-map__input" />
      {project && category ? (
        <ExploreMarkerCard
          project={project}
          categoryLabel={category}
          screen={screen}
          bounds={bounds}
          openLabel={openLabel}
          low={low}
        />
      ) : null}
    </div>
  );
}