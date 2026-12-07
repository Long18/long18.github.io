import { useCallback, useEffect, useRef, useState } from 'react';

import { stageCopy } from '../../../content/stage-copy';
import { pickExplorePin } from '@long18/engine-world/sets/explore/explore-pick';
import { explorePinScreenPx } from '@long18/engine-world/sets/explore/explore-pin-project';
import { pinBoardY, pinScaleAt, PIN_FOOT_GUESS, SIGN_Z } from '@long18/engine-world/sets/explore/explore-pin-scale';
import { exploreTown } from '@long18/engine-world/sets/explore/explore-town';
import type { StageContext } from '../stage-view';
import { attachExploreInput } from './explore-input';
import { exploreOpenPinRef } from './explore-open-pin';
import { CursorChip } from '../../../components/ink/cursor-chip';
import { ExploreMarkerCard } from './explore-marker-card';
import { clampPan, type Pan } from './explore-pan';
import { START_ZOOM } from './explore-marker-spot';

type Shot = import('@long18/engine-world/camera-shot').CameraShot;

/** Screen px of a building's sign (it stands `SIGN_Z` in front), where its card and the fidelity click aim. */
function boardPx(x: number, z: number, shot: Shot, bounds: { w: number; h: number }) {
  const k = pinScaleAt(shot, bounds, x, PIN_FOOT_GUESS, z);
  return explorePinScreenPx(x, z + SIGN_Z * k, shot, bounds, pinBoardY(PIN_FOOT_GUESS, k));
}

type Props = { ctx: StageContext; pan: Pan; bounds: { w: number; h: number }; shot: import('@long18/engine-world/camera-shot').CameraShot };

/** Full-viewport pan/zoom input over the 3D map; DOM card for the picked pin. */
export function ExploreMap({ ctx, pan, bounds, shot }: Props) {
  const layer = useRef<HTMLDivElement>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [hoverId, setHoverId] = useState<string | null>(null);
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

  // The pin under the pointer, picked once per frame while no button is down (a drag pans, it does not hover).
  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    let frame = 0;
    let at: { x: number; y: number } | null = null;
    const tick = () => {
      frame = 0;
      if (!at) return;
      const w = Math.max(1, bounds.w);
      const h = Math.max(1, bounds.h);
      setHoverId(pickExplorePin((at.x / w) * 2 - 1, -((at.y / h) * 2 - 1)) ?? null);
    };
    const move = (event: PointerEvent) => {
      if (event.buttons !== 0) return setHoverId(null);
      at = { x: event.clientX, y: event.clientY };
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const leave = () => {
      at = null;
      setHoverId(null);
    };
    el.addEventListener('pointermove', move);
    el.addEventListener('pointerleave', leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerleave', leave);
    };
  }, [bounds]);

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
    const spot = exploreTown(ctx.snapshot).byId.get(openId);
    const world = { x: spot?.x ?? 0, z: spot?.z ?? 0 };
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
  }, [openId, ctx.snapshot, shot, bounds]);

  useEffect(() => {
    const el = layer.current;
    if (!el) return;
    const { spots } = exploreTown(ctx.snapshot);
    let frame = 0;
    const tick = () => {
      if (bounds.w >= 1 && bounds.h >= 1) {
        const spot = spots[Math.floor(spots.length / 2)] ?? { x: 0, z: 0 };
        const pt = boardPx(spot.x, spot.z, shot, bounds);
        if (Number.isFinite(pt.x) && Number.isFinite(pt.y)) {
          el.setAttribute('data-fidelity-pin-x', String(Math.round(pt.x)));
          el.setAttribute('data-fidelity-pin-y', String(Math.round(pt.y)));
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [ctx.snapshot, shot, bounds]);

  const project =
    openId && ctx.snapshot.projects.find((p) => p.id === openId && p.published);
  const category =
    project && ctx.snapshot.categories.find((c) => c.id === project.category_id)?.label;
  const chipTitle =
    hoverId && hoverId !== openId ? (ctx.snapshot.projects.find((p) => p.id === hoverId && p.published)?.title ?? null) : null;
  const low = screen.y > bounds.h * 0.5;
  const openLabel = ctx.snapshot.siteText['stage.shipped.action'] ?? 'Open the project';

  return (
    <div className="explore-map" data-tier={ctx.tier}>
      {copy.hint && !project ? <span className="explore-map__hint ink-pill ink-label">{copy.hint}</span> : null}
      <div ref={layer} className="explore-map__input" data-hover={hoverId ? '' : undefined} />
      <CursorChip title={chipTitle} />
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