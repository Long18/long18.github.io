import { useCallback, useEffect, useRef } from 'react';

import type { ActorLayer } from '../engine/actors/actor-layer';
import type { ActorLayout, ActorPose } from '../engine/actors/actor-types';
import { measureAnchors } from '../engine/actors/measure-anchors';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { CoverLayer } from '../engine/stages/covers/cover-layer';
import { createDomStageHost } from '../engine/stages/dom-stage-host';
import { stageViews } from '../engine/stages/stage-registry';
import { useExperienceStore } from '../store/experience-store';
import { ActorCanvas } from './actor-canvas';
import { createActorsDemoCast } from './actors-demo-cast';
import { stageFor } from './stage-for';

const NO_ACTORS: readonly ActorPose[] = [];

/** Mounts the DOM stages and drives them from the experience store every frame. */
export function StageHost() {
  const ref = useRef<HTMLDivElement>(null);
  const hostRef = useRef<ReturnType<typeof createDomStageHost> | null>(null);
  const actorsRef = useRef<{ layer: ActorLayer | null; shown: string | null }>({ layer: null, shown: null });
  const locale = useExperienceStore((state) => state.locale);
  const tier = useExperienceStore((state) => state.snapshot.tier);
  const remeasure = useRef<(() => void) | null>(null);
  const onLayer = useCallback((layer: ActorLayer | null) => {
    actorsRef.current = { layer, shown: null };
    // CSS reserves room for the actors only while they run.
    if (layer) ref.current?.setAttribute('data-actors', 'on');
    else ref.current?.removeAttribute('data-actors');
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const store = useExperienceStore.getState;
    const send = store().send;
    const snapshot = loadSnapshot(store().locale);
    const views = stageViews(snapshot);
    const casts = new Map(views.map((view) => [view.id, view.cast]));
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
    // An anchor that appears or disappears (the explore card) moves the layout; watch the shown section only.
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
    // Anchors are read on show and resize only, never per frame.
    const measure = (stageId: string) => {
      const section = el.querySelector(`[data-stage="${stageId}"]`);
      layout = section ? measureAnchors(section) : {};
      if (section) actorsRef.current.layer?.show(stageId, section);
      watchAnchors(section);
    };
    const onResize = () => {
      if (actorsRef.current.shown) measure(actorsRef.current.shown);
    };
    remeasure.current = onResize;
    window.addEventListener('resize', onResize);
    // Web fonts move the anchors once they load.
    let gone = false;
    void document.fonts?.ready.then(() => {
      if (!gone) onResize();
    });
    let ready = false;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      time = reducedMotion ? 0 : now / 1000;
      const snapshot = store().snapshot;
      const stage = stageFor(snapshot);
      host.show(stage.id);
      if (!ready) {
        ready = true;
        send({ type: 'sceneReady' });
      }
      const hold = snapshot.gate?.holding ? snapshot.gate.holdProgress : null;
      host.frame(stage.t, hold, dt);
      const actors = actorsRef.current;
      if (actors.layer) {
        if (actors.shown !== stage.id) {
          actors.shown = stage.id;
          measure(stage.id);
          const first = casts.get(stage.id);
          actors.layer.prepare(first ? first(reducedMotion ? 1 : stage.t, layout, time, 0) : NO_ACTORS);
        }
        const cast = casts.get(stage.id);
        const t = reducedMotion ? 1 : stage.t;
        actors.layer.frame(demo ? demo(now) : cast ? cast(t, layout, time, hold ?? 0) : NO_ACTORS);
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      gone = true;
      watchAnchors(null);
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', onResize);
      host.stop();
      hostRef.current = null;
    };
  }, []);

  useEffect(() => {
    hostRef.current?.setLocale(locale);
    // The new copy reflows after React renders it; measure again then.
    const id = requestAnimationFrame(() => requestAnimationFrame(() => remeasure.current?.()));
    return () => cancelAnimationFrame(id);
  }, [locale]);

  return (
    <>
      <div ref={ref} className="stage-host" aria-hidden="true" />
      <ActorCanvas tier={tier} onLayer={onLayer} />
      <CoverLayer />
    </>
  );
}
