import type { Group } from 'three';

import type { StageContext } from '../stage-context';
import { createExploreMapController } from './explore-map-controller';
import {
  emitExploreEnter,
  emitExploreHover,
  emitExploreMarker,
  emitExploreOpen,
  emitExploreSelect,
  onExploreCommand,
} from './explore-map-events';
import { attachExploreMapInput } from './explore-map-input';

export type ExploreMapStage = {
  enter: () => void;
  update: (dt: number) => { framingMul: number; zoomHalf: number };
  teardown: () => void;
  leave: () => void;
  panOffset: () => { x: number; y: number };
  setStick: (x: number, y: number) => void;
};

export function createExploreMapStage(
  ctx: StageContext,
  mapAspect: number,
  mapWidth: number,
  mapHeight: number,
  markerRoot: Group,
): ExploreMapStage {
  const map = createExploreMapController(mapAspect);
  let pointer = { x: 0, y: 0 };
  let selected: number | null = null;

  const viewport = () => ({
    w: window.innerWidth,
    h: window.innerHeight,
    aspect: window.innerWidth / Math.max(window.innerHeight, 1),
  });

  const sites = (): Array<{ x: number; y: number }> =>
    markerRoot.children.map((child) => ({ x: child.position.x, y: child.position.y }));

  const canvas = document.querySelector('canvas[role="application"]');
  let framing = 1;
  const input = attachExploreMapInput(
    () => true,
    (deltaY, clientX, clientY) => map.wheel(deltaY, clientX, clientY, viewport()),
  );

  const onDown: EventListener = (event) => {
    const e = event as PointerEvent;
    pointer = { x: e.clientX, y: e.clientY };
    map.pointerDown(e.clientX, e.clientY);
  };
  const onMove: EventListener = (event) => {
    const e = event as PointerEvent;
    pointer = { x: e.clientX, y: e.clientY };
    map.pointerMove(e.clientX, e.clientY);
  };
  const onUp = (): void => {
    const release = map.pointerUp();
    if (!release || release.moved) return;
    const v = viewport();
    const hit = map.pickAt(release.lastX, release.lastY, sites(), v, framing);
    selected = hit;
    emitExploreSelect({ index: selected });
    const id: unknown = hit === null ? undefined : markerRoot.children[hit]?.userData.id;
    if (typeof id === 'string') emitExploreOpen({ id });
  };

  const offZoom = map.bindCommands();
  const offCommands = onExploreCommand((detail) => {
    if (detail.command === 'select') {
      selected = detail.index;
      return;
    }
    if (detail.command !== 'next' && detail.command !== 'prev') return;
    const list = sites().map((_, i) => i);
    if (!list.length) return;
    const cur = selected ?? -1;
    const at = cur < 0 ? (detail.command === 'next' ? 0 : list.length - 1) : cur;
    const step = detail.command === 'next' ? 1 : -1;
    selected = list[(at + step + list.length) % list.length]!;
    emitExploreSelect({ index: selected });
  });

  const attachPointer = (): void => {
    canvas?.addEventListener('pointerdown', onDown);
    canvas?.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };
  const detachPointer = (): void => {
    canvas?.removeEventListener('pointerdown', onDown);
    canvas?.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };

  return {
    enter() {
      map.reset();
      selected = null;
      emitExploreEnter();
      input.setActive(true);
      attachPointer();
    },
    update(dt) {
      const v = viewport();
      framing = map.step(dt, ctx.reducedMotion, v, mapWidth, mapHeight);
      const hover = map.pickAt(pointer.x, pointer.y, sites(), v, framing);
      if (hover === null) emitExploreHover({ index: null, x: 0, y: 0 });
      else {
        const site = sites()[hover]!;
        const s = map.screenOf(site.x, site.y, v, framing);
        emitExploreHover({ index: hover, x: s.x, y: s.y });
      }
      if (selected !== null) {
        const site = sites()[selected];
        if (site) emitExploreMarker(map.screenOf(site.x, site.y, v, framing));
      }
      return { framingMul: framing, zoomHalf: map.zoomHalf };
    },
    teardown() {
      input.setActive(false);
      input.dispose();
      detachPointer();
      offCommands();
      offZoom();
    },
    leave() {
      input.setActive(false);
      detachPointer();
    },
    panOffset: () => map.pan,
    setStick(x, y) {
      map.stick.x = x;
      map.stick.y = y;
    },
  };
}