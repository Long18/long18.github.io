import { useEffect } from 'react';

import { createStageBed } from '../engine/audio/stage-bed';
import { BOOT_FONTS } from '../engine/core/loading/boot-unit-ids';
import { attachInput } from '../engine/input/attach-input';
import { HudRoot } from '../hud/hud-root';
import { StageLayer } from '../panels/stage-layer';
import { useExperienceStore } from '../store/experience-store';
import { StageHost } from './stage-host';

export function BootApp() {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const sceneTone = useExperienceStore((state) => state.snapshot.sceneTone);
  const step = useExperienceStore((state) => state.step);

  useEffect(() => {
    const send = useExperienceStore.getState().send;
    if (document.fonts) void document.fonts.ready.then(() => send({ type: 'loadDone', id: BOOT_FONTS }));
    else send({ type: 'loadDone', id: BOOT_FONTS });
    const input = attachInput(window, (intent) => useExperienceStore.getState().send(intent), {
      viewportHeight: () => window.innerHeight,
      gateShown: () => useExperienceStore.getState().snapshot.gate?.shown ?? false,
    });
    return () => input.detach();
  }, []);

  useEffect(() => {
    const bed = createStageBed();
    const unlock = () => bed.unlock();
    window.addEventListener('pointerdown', unlock);
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(Math.max(0, now - last), 100);
      step(dt);
      last = now;
      bed.sync(useExperienceStore.getState().snapshot);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointerdown', unlock);
      bed.stop();
    };
  }, [step]);

  useEffect(() => {
    document.documentElement.dataset.scene = sceneTone;
    const counter = document.getElementById('fp-backdrop__counter');
    if (counter) counter.hidden = phase !== 'loading';
  }, [phase, sceneTone]);

  return (
    <>
      <StageHost />
      <StageLayer />
      <HudRoot />
    </>
  );
}
