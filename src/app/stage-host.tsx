import { useCallback, useEffect, useRef } from 'react';

import type { ActorLayout, ActorPose } from '../engine/world/actors/actor-types';
import { measureAnchors } from '../engine/world/actors/measure-anchors';
import { BOOT_WORLD } from '../engine/core/loading/boot-unit-ids';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { applyRig, easeAt60, easePointer, pointerInfluence } from '../engine/world/camera-rig';
import { cameraAt } from '../engine/world/camera-path';
import { defaultCameraKeys } from '../engine/world/default-shots';
import { CoverLayer } from '../engine/stages/covers/cover-layer';
import { createDomStageHost } from '../engine/stages/dom-stage-host';
import { stageViews } from '../engine/stages/stage-registry';
import type { CameraShot } from '../engine/world/camera-shot';
import type { WorldLayer } from '../engine/world/world-layer';
import { useExperienceStore } from '../store/experience-store';
import { createActorsDemoCast } from './actors-demo-cast';
import { stageFor } from './stage-for';
import { WorldCanvas } from './world-canvas';

const NO_ACTORS: readonly ActorPose[] = [];
const SHOT: CameraShot = { position: [0, 9, 16], target: [0, 1, 0], fov: 35 };
const STAGE_ORDER = ['press-start', 'player', 'shipped', 'stack', 'timeline', 'explore'] as const;

function nextStageViewId(current: string): string | null {
  const i = STAGE_ORDER.indexOf(current as (typeof STAGE_ORDER)[number]);
  return i < 0 || i >= STAGE_ORDER.length - 1 ? null : STAGE_ORDER[i + 1]!;
}

/** Mounts the DOM stages and drives them from the experience store every frame. */
export function StageHost() {
  const ref = useRef<HTMLDivElement>(null);
  const hostRef = useRef<ReturnType<typeof createDomStageHost> | null>(null);
  const worldRef = useRef<{ layer: WorldLayer | null; shown: string | null }>({ layer: null, shown: null });
  const locale = useExperienceStore((state) => state.locale);
  const tier = useExperienceStore((state) => state.snapshot.tier);
  const remeasure = useRef<(() => void) | null>(null);
  const onLayer = useCallback((layer: WorldLayer | null) => {
    worldRef.current = { layer, shown: null };
    if (layer) {
      ref.current?.setAttribute('data-world', 'on');
      useExperienceStore.getState().send({ type: 'loadDone', id: BOOT_WORLD });
    } else ref.current?.removeAttribute('data-world');
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const store = useExperienceStore.getState;
    const send = store().send;
    const snapshot = loadSnapshot(store().locale);
    const views = stageViews(snapshot);
    const casts = new Map(views.map((view) => [view.id, view.cast]));
    const cameras = new Map(views.map((view) => [view.id, view.cameraPath]));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
    const pointerTarget = { x: 0, y: 0 };
    const pointerEase = { x: 0, y: 0 };
    const onPointerMove = (e: PointerEvent) => {
      pointerTarget.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerTarget.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    const host = createDomStageHost(el, views, {
      snapshot,
      locale: store().locale,
      tier: store().snapshot.tier,
      reducedMotion,
      narrow: window.innerWidth < 768,
      send,
    });
    hostRef.current = host;
    const demo =
      import.meta.env.DEV && new URLSearchParams(window.location.search).get('actors') === 'demo'
        ? createActorsDemoCast()
        : null;
    let layout: ActorLayout = {};
    let time = 0;
    let watch: MutationObserver | null = null;
    let watched: Element | null = null;
    const watchAnchors = (section: Element | null) => {
      if (section === watched) return;
      watch?.disconnect();
      watched = section;
      if (!section || typeof MutationObserver === 'undefined') return;
      watch = new MutationObserver(() => remeasure.current?.());
      watch.observe(section, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-actor-anchor'] });
    };
    const measure = (stageId: string) => {
      const section = el.querySelector(`[data-stage="${stageId}"]`);
      layout = section ? measureAnchors(section) : {};
      if (section) worldRef.current.layer?.show(stageId, section);
      watchAnchors(section);
    };
    const onResize = () => {
      if (worldRef.current.shown) measure(worldRef.current.shown);
    };
    remeasure.current = onResize;
    window.addEventListener('resize', onResize);
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) onResize();
    });
    let hostReady = false;
    let frame = 0;
    let last = performance.now();
    let prevTotal = store().snapshot.totalProgress;
    let scrollSpeed = 0;
    let stageIdleFrames = 0;
    const rigShot: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 35 };
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      time = reducedMotion ? 0 : now / 1000;
      if (!reducedMotion && !coarsePointer) easePointer(pointerEase, pointerTarget, 0.08, dt);
      const snapshot = store().snapshot;
      const stage = stageFor(snapshot);
      const speedInstant = dt > 0 ? Math.abs(snapshot.totalProgress - prevTotal) / dt : 0;
      prevTotal = snapshot.totalProgress;
      scrollSpeed += (speedInstant - scrollSpeed) * easeAt60(0.15, dt);
      host.show(stage.id);
      if (!hostReady) {
        hostReady = true;
        send({ type: 'sceneReady' });
      }
      const hold = snapshot.gate?.holding ? snapshot.gate.holdProgress : null;
      host.frame(stage.t, hold, dt);
      const world = worldRef.current;
      if (world.layer) {
        if (world.shown !== stage.id) {
          world.shown = stage.id;
          stageIdleFrames = 0;
          measure(stage.id);
          const first = casts.get(stage.id);
          world.layer.prepare(
            first ? first(reducedMotion ? 1 : stage.t, layout, time, 0, scrollSpeed) : NO_ACTORS,
          );
        } else {
          stageIdleFrames += 1;
          if (stageIdleFrames === 1) {
            const nextId = nextStageViewId(stage.id);
            if (nextId) {
              world.layer.prewarm(nextId);
              const nextCast = casts.get(nextId);
              world.layer.prepare(
                nextCast ? nextCast(reducedMotion ? 1 : 0, {}, time, 0, 0) : NO_ACTORS,
              );
            }
          }
        }
        const cast = casts.get(stage.id);
        const t = reducedMotion ? 1 : stage.t;
        const poses = demo ? demo(now) : cast ? cast(t, layout, time, hold ?? 0, scrollSpeed) : NO_ACTORS;
        const cam = cameras.get(stage.id);
        const keys = defaultCameraKeys[stage.id];
        const baseShot = reducedMotion
          ? (cam ? cam(1) : keys ? cameraAt(keys, 1, SHOT) : SHOT)
          : cam
            ? cam(t)
            : keys
              ? cameraAt(keys, t, SHOT)
              : SHOT;
        const influence = pointerInfluence(stage.id, t, reducedMotion, coarsePointer);
        applyRig(baseShot, pointerEase, influence, rigShot);
        world.layer.frame(poses, rigShot, t, time, hold ?? 0, scrollSpeed);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      gone = true;
      watchAnchors(null);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      host.stop();
      hostRef.current = null;
    };
  }, []);

  useEffect(() => {
    hostRef.current?.setLocale(locale);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => remeasure.current?.()));
    return () => cancelAnimationFrame(id);
  }, [locale]);

  return (
    <>
      <WorldCanvas tier={tier} onLayer={onLayer} />
      <div ref={ref} className="stage-host" aria-hidden="true" />
      <CoverLayer />
    </>
  );
}