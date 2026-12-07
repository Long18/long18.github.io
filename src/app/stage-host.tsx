import { lazy, Suspense, useCallback, useEffect, useRef } from 'react';

import type { ActorLayout, ActorPose } from '@long18/engine-world/actors/actor-types';
import { measureAnchors } from '@long18/engine-world/actors/measure-anchors';
import { BOOT_WORLD } from '../engine/core/loading/boot-unit-ids';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { applyRig, easeAt60, easePointer, pointerInfluence } from '@long18/engine-world/camera-rig';
import { defaultCameraKeys } from '@long18/engine-world/default-shots';
import type { CameraShot } from '@long18/engine-world/camera-shot';
import type { WorldLayer } from '@long18/engine-world/world-layer';
import { useExperienceStore } from '../store/experience-store';
import { createFrameProbe } from './create-frame-probe';
import { createAnchorWatch } from './create-anchor-watch';
import { createHandoverDriver } from './handover-step';
import { stageBaseShot } from './stage-base-shot';
import { trackPointer } from './track-pointer';
import { nextStageViewId } from './next-stage-view-id';
import { stageFor } from './stage-for';
import { WorldCanvas } from './world-canvas';
import { ZeroFloorBackdrop } from '../panels/zero-floor-backdrop';

const CoverLayer = lazy(() => import('../engine/stages/covers/cover-layer').then((m) => ({ default: m.CoverLayer })));

const NO_ACTORS: readonly ActorPose[] = [];

type DomHost = {
  show(id: string): void;
  frame(t: number, hold: number | null, dt: number): void;
  stop(): void;
  setLocale(locale: import('../content/snapshot/resolve-i18n').SnapshotLocale): void;
};

/** Mounts the DOM stages and drives them from the experience store every frame. */
export function StageHost() {
  const ref = useRef<HTMLDivElement>(null);
  const hostRef = useRef<DomHost | null>(null);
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
    let cancelled = false;
    let stopLoop: (() => void) | null = null;
    const probe = new URLSearchParams(window.location.search).has('frameProbe');
    void (async () => {
      const [{ stageViews }, { createDomStageHost }, demoMod] = await Promise.all([
        import('../engine/stages/stage-registry'),
        import('../engine/stages/dom-stage-host'),
        import.meta.env.DEV && new URLSearchParams(window.location.search).get('actors') === 'demo'
          ? import('./actors-demo-cast')
          : Promise.resolve(null),
      ]);
      if (cancelled || !ref.current) return;
      const root = ref.current;
      const store = useExperienceStore.getState;
      const send = store().send;
      const snapshot = loadSnapshot(store().locale);
      const views = stageViews(snapshot);
      const casts = new Map(views.map((view) => [view.id, view.cast]));
      const cameras = new Map(views.map((view) => [view.id, view.cameraPath]));
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
      const pointer = trackPointer();
      const pointerTarget = pointer.target;
      const pointerEase = pointer.ease;
      const host = createDomStageHost(root, views, {
        snapshot,
        locale: store().locale,
        tier: store().snapshot.tier,
        reducedMotion,
        narrow: window.innerWidth < 768,
        send,
      });
      hostRef.current = host;
      const demo = demoMod ? demoMod.createActorsDemoCast() : null;
      let layout: ActorLayout = {};
      let time = 0;
      const watchAnchors = createAnchorWatch(() => remeasure.current?.());
      const measure = (stageId: string) => {
        const section = root.querySelector(`[data-stage="${stageId}"]`);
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
      const frameProbe = createFrameProbe(), handover = createHandoverDriver(reducedMotion);
      const rigShot: CameraShot = { position: [0, 0, 0], target: [0, 0, 0], fov: 35 };
      const tick = (now: number) => {
        const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
        last = now;
        time = reducedMotion ? 0 : now / 1000;
        if (!reducedMotion && !coarsePointer) easePointer(pointerEase, pointerTarget, 0.08, dt);
        const snap = store().snapshot;
        const stage = stageFor(snap);
        const speedInstant = dt > 0 ? Math.abs(snap.totalProgress - prevTotal) / dt : 0;
        prevTotal = snap.totalProgress;
        scrollSpeed += (speedInstant - scrollSpeed) * easeAt60(0.15, dt);
        host.show(stage.id);
        if (!hostReady) {
          hostReady = true;
          send({ type: 'sceneReady' });
        }
        const hold = snap.gate?.holding ? snap.gate.holdProgress : null;
        host.frame(stage.t, hold, dt);
        const world = worldRef.current;
        if (world.layer) {
          if (world.shown !== stage.id) {
            world.shown = stage.id;
            stageIdleFrames = 0;
            if (probe) frameProbe.start();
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
          const baseShot = stageBaseShot(cam, defaultCameraKeys[stage.id], t);
          const influence = pointerInfluence(stage.id, t, reducedMotion, coarsePointer);
          applyRig(baseShot, pointerEase, influence, rigShot);
          handover.frame(snap, dt, rigShot);
          world.layer.frame(poses, rigShot, t, time, hold ?? 0, scrollSpeed);
        }
        frameProbe.sample(stage.id, dt);
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
      stopLoop = () => {
        gone = true;
        handover.reset();
        watchAnchors(null);
        cancelAnimationFrame(frame);
        window.removeEventListener('resize', onResize);
        pointer.stop();
        host.stop();
        hostRef.current = null;
      };
    })();
    return () => {
      cancelled = true;
      stopLoop?.();
    };
  }, []);

  useEffect(() => {
    hostRef.current?.setLocale(locale);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => remeasure.current?.()));
    return () => cancelAnimationFrame(id);
  }, [locale]);

  return (
    <>
      <ZeroFloorBackdrop />
      <WorldCanvas tier={tier} onLayer={onLayer} />
      <div ref={ref} className="stage-host" aria-hidden="true" />
      <Suspense fallback={null}>
        <CoverLayer />
      </Suspense>
    </>
  );
}