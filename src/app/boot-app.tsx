import { useEffect } from 'react';

import { createZeroSound } from '../engine/audio/zero-sound';
import { createAudioDirector } from '../engine/audio/audio-director';
import { createGateAudio } from '../engine/audio/gate-audio';
import { BOOT_FONTS } from '../engine/core/loading/boot-unit-ids';
import { attachInput } from '../engine/input/attach-input';
import { HudRoot } from '../hud/hud-root';
import { StageLayer } from '../panels/stage-layer';
import { useExperienceStore } from '../store/experience-store';
import { attachExperienceTracking } from './attach-experience-tracking';
import { StageHost } from './stage-host';
import { applyConsentEnforcementFromState } from '../analytics/consent-enforcement';
import { readConsentState } from '../analytics/consent-gate';
import { mountConsentClient } from '../panels/consent';

export function BootApp() {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const sceneTone = useExperienceStore((state) => state.snapshot.sceneTone);
  const step = useExperienceStore((state) => state.step);

  useEffect(() => {
    // Initialize consent enforcement immediately
    applyConsentEnforcementFromState(readConsentState())

    // Mount consent banner only after gate phase completes (phase === 'running')
    let unmountConsent: (() => void) | null = null
    const unsub = useExperienceStore.subscribe((state) => {
      if (state.snapshot.phase === 'running' && !unmountConsent) {
        unmountConsent = mountConsentClient()
        unsub()
      }
    })
    return () => {
      unsub()
      unmountConsent?.()
    }
  }, [])

  useEffect(() => attachExperienceTracking(useExperienceStore), []);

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
    const sound = createZeroSound();
    const detach = sound.attach();
    let last = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const dt = Math.min(Math.max(0, now - last), 100);
      step(dt);
      last = now;
      sound.sync(useExperienceStore.getState().snapshot);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      detach();
      sound.stop();
    };
  }, [step]);

  useEffect(() => {
    const director = createAudioDirector();
    director.unlock();
    const gateAudio = createGateAudio(director.graph);
    const detachGate = gateAudio.attach();
    let frame = 0;
    const tick = () => {
      director.sync(useExperienceStore.getState().snapshot);
      gateAudio.sync(useExperienceStore.getState().snapshot);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      detachGate();
      gateAudio.stop();
      director.stop();
    };
  }, []);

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