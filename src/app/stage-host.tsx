import { useEffect, useRef } from 'react';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import { attachGateDraw } from '../engine/input/attach-gate-draw';
import { CoverLayer } from '../engine/stages/covers/cover-layer';
import { createDomStageHost } from '../engine/stages/dom-stage-host';
import { stageViews } from '../engine/stages/stage-registry';
import { useExperienceStore } from '../store/experience-store';
import { stageFor } from './stage-for';

/** Mounts the DOM stages and drives them from the experience store every frame. */
export function StageHost() {
  const ref = useRef<HTMLDivElement>(null);
  const hostRef = useRef<ReturnType<typeof createDomStageHost> | null>(null);
  const locale = useExperienceStore((state) => state.locale);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const store = useExperienceStore.getState;
    const send = store().send;
    const host = createDomStageHost(el, stageViews(), {
      snapshot: loadSnapshot(store().locale),
      locale: store().locale,
      tier: store().snapshot.tier,
      reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
      narrow: window.innerWidth < 768,
      send,
    });
    hostRef.current = host;
    const detachDraw = attachGateDraw(send, () => store().snapshot.phase === 'gate');
    let ready = false;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - last) / 1000));
      last = now;
      const snapshot = store().snapshot;
      const stage = stageFor(snapshot);
      host.show(stage.id);
      if (!ready) {
        ready = true;
        send({ type: 'sceneReady' });
      }
      const hold = snapshot.gate?.holding ? snapshot.gate.holdProgress : null;
      host.frame(stage.t, hold, dt);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      detachDraw();
      host.stop();
      hostRef.current = null;
    };
  }, []);

  useEffect(() => {
    hostRef.current?.setLocale(locale);
  }, [locale]);

  return (
    <>
      <div ref={ref} className="stage-host" aria-hidden="true" />
      <CoverLayer />
    </>
  );
}
