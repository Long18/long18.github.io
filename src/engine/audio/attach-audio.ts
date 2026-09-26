import { loadSnapshot } from '../../content/snapshot/load-snapshot';
import { stageRefs } from '../../content/stage-copy';
import type { Engine } from '../core/engine/engine';
import { createAudioGraph, type CreateAudioContext } from './audio-graph';
import { createAudioDirector, type CreateVoices } from './audio-director';
import { attachAudioUnlock } from './audio-unlock';
import {
  readSoundPreference,
  soundPlaysAfterUnlock,
  writeSoundPreference,
  type SoundPreference,
} from './sound-preference';
import { attachVisibilityAudio } from './visibility-audio';
import { createDrawingLoopVoice } from './voices/drawing-loop';
import { createGateVoice } from './voices/gate';
import { createHoldSweepVoice } from './voices/hold-sweep';
import { playCoin } from './voices/coin';
import { playGlass } from './voices/glass';
import { playTick } from './voices/tick';
import { playTunnel } from './voices/tunnel';
import { playWhoosh } from './voices/whoosh';
import { playClick } from './voices/click';
import { createS1Voice } from './voices/s1';
import { createS23Voice } from './voices/s23';
import { createS45Voice } from './voices/s45';
import { createS5Voice } from './voices/s5';

export const MUFFLE_EVENT = 'portfolio:muffle';
export const UI_CLICK_EVENT = 'portfolio:ui-click';

const createPortfolioVoices: CreateVoices = (ctx, bus) => ({
  beds: {
    gate: createGateVoice(ctx, bus),
    s1: createS1Voice(ctx, bus),
    s23: createS23Voice(ctx, bus),
    s45: createS45Voice(ctx, bus),
    s5: createS5Voice(ctx, bus),
  },
  holdSweep: createHoldSweepVoice(ctx, bus),
  playTick,
  playGlass,
  playTunnel,
  playCoin,
});

type VisibilityDoc = Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'>;

export type AttachAudioOpts = {
  engine: Engine;
  unlockTarget?: EventTarget;
  doc?: VisibilityDoc;
  storage?: Storage;
  createContext?: CreateAudioContext;
};

export function dispatchPortfolioUiClick(): void {
  window.dispatchEvent(new CustomEvent(UI_CLICK_EVENT));
}

export function dispatchPortfolioMuffle(open: boolean): void {
  window.dispatchEvent(new CustomEvent(MUFFLE_EVENT, { detail: open }));
}

export type AttachedAudio = {
  frame: (snapshot: import('../core/engine/snapshot').EngineSnapshot, dt: number) => void;
  detach: () => void;
};

export function attachAudio(opts: AttachAudioOpts): AttachedAudio {
  const storage = opts.storage ?? localStorage;
  const createContext: CreateAudioContext =
    opts.createContext ?? (() => new AudioContext());
  const graph = createAudioGraph({ createContext });
  const content = loadSnapshot('en');
  const stackChipTotal = stageRefs(content, 'stack', 'coins').length;
  const director = createAudioDirector({ graph, createVoices: createPortfolioVoices, stackChipTotal });
  const drawing = { loop: null as ReturnType<typeof createDrawingLoopVoice> | null };

  const syncSoundFromPreference = (): void => {
    const pref = readSoundPreference(storage);
    if (pref === 'off') opts.engine.dispatch({ type: 'setSound', on: false });
    else if (pref === 'on') opts.engine.dispatch({ type: 'setSound', on: true });
  };
  syncSoundFromPreference();

  const target = opts.unlockTarget ?? window;
  const detachUnlock = attachAudioUnlock(target, {
    unlock: () => {
      graph.unlock();
      if (soundPlaysAfterUnlock(storage)) {
        opts.engine.dispatch({ type: 'setSound', on: true });
      }
      const ctx = graph.context;
      const bus = graph.muffleBus;
      if (ctx && bus && !drawing.loop) {
        drawing.loop = createDrawingLoopVoice(ctx, bus);
      }
    },
  });
  const doc: VisibilityDoc = opts.doc ?? document;
  const detachVisibility = attachVisibilityAudio(graph, doc);

  let lastSoundOn: boolean | null = null;
  const detachEngine = opts.engine.subscribe((snapshot) => {
    if (snapshot.soundOn !== lastSoundOn) {
      lastSoundOn = snapshot.soundOn;
      const pref: SoundPreference = snapshot.soundOn ? 'on' : 'off';
      writeSoundPreference(pref, storage);
    }
  });

  const onMuffle = (event: Event) => {
    const detail = (event as CustomEvent<boolean>).detail;
    director.setMuffle(Boolean(detail));
    const ctx = graph.context;
    const bus = graph.cleanBus;
    if (ctx && bus) playWhoosh(ctx, bus, ctx.currentTime);
  };

  const onUiClick = () => {
    const ctx = graph.context;
    const bus = graph.cleanBus;
    if (ctx && bus) playClick(ctx, bus, ctx.currentTime);
  };

  window.addEventListener(MUFFLE_EVENT, onMuffle);
  window.addEventListener(UI_CLICK_EVENT, onUiClick);

  const detach = () => {
    detachUnlock();
    detachVisibility();
    detachEngine();
    window.removeEventListener(MUFFLE_EVENT, onMuffle);
    window.removeEventListener(UI_CLICK_EVENT, onUiClick);
    drawing.loop?.stop(0);
    director.dispose();
    graph.dispose();
  };

  let reported = false;
  const frame = (snapshot: import('../core/engine/snapshot').EngineSnapshot, dt: number) => {
    // Sound must never stop the frame loop: report once and keep rendering.
    try {
      director.frame(snapshot, dt);
    } catch (error) {
      if (!reported) console.error('audio frame failed', error);
      reported = true;
      return;
    }
    const drawingGate = snapshot.gate;
    if (drawing.loop && drawingGate?.strokeDrawing) {
      drawing.loop.start();
      drawing.loop.setSpeed(drawingGate.strokeSpeed);
    } else if (drawing.loop) {
      drawing.loop.setSpeed(0);
    }
  };

  return {
    frame,
    detach,
  };
}