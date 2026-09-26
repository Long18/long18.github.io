import type { EngineSnapshot } from '../core/engine/snapshot';
import type { AudioGraph } from './audio-graph';
import { diffAudioEvents } from './audio-events';
import {
  BED_FADE_IN_S,
  BED_FADE_OUT_S,
  bedsForStage,
  holdCrossfadeBeds,
  nextStageAfterHold,
} from './stage-beds';
import { BED_LEVELS, type BedId } from './voices/voice-levels';
import { playLoader } from './voices/loader';
import type { BedVoice, HoldSweepVoice, OneShotVoice } from './voices/voice-types';

const HOLD_CANCEL_BED_S = 0.3;
const HOLD_COMPLETE_BED_S = 0.4;
const HOLD_SWEEP_OUT_S = 0.1;

export type AudioVoices = {
  beds: Record<BedId, BedVoice>;
  holdSweep: HoldSweepVoice;
  playTick: OneShotVoice;
  playGlass: OneShotVoice;
  playTunnel: OneShotVoice;
  playCoin: OneShotVoice;
};

export type CreateVoices = (ctx: AudioContext, muffleBus: AudioNode) => AudioVoices;

export type AudioDirector = {
  frame: (snapshot: EngineSnapshot, dt: number) => void;
  setMuffle: (open: boolean) => void;
  dispose: () => void;
};

type DirectorOpts = {
  graph: AudioGraph;
  createVoices: CreateVoices;
  holdDurationSec?: number;
  stackChipTotal?: number;
};

const BED_IDS = Object.keys(BED_LEVELS) as BedId[];

const applyBedMix = (
  voices: AudioVoices,
  mix: { id: BedId; share: number }[],
  fadeIn: number,
  fadeOut: number,
) => {
  for (const id of BED_IDS) {
    let share = 0;
    for (const bed of mix) {
      if (bed.id === id) {
        share = bed.share;
        break;
      }
    }
    const voice = voices.beds[id];
    if (share > 0) voice.setLevel(share, fadeIn);
    else voice.setLevel(0, fadeOut);
  }
};

export function createAudioDirector(opts: DirectorOpts): AudioDirector {
  const { graph, createVoices, holdDurationSec = 1.5, stackChipTotal } = opts;
  let voices: AudioVoices | null = null;
  let prev: EngineSnapshot | null = null;
  const visited = new Set<string>();
  let muted = true;
  let armed = false;
  let holdStage = '';
  let muffleSources = 0;
  let wasUnlocked = false;

  const ensureVoices = (): AudioVoices | null => {
    const ctx = graph.context;
    const bus = graph.muffleBus;
    if (!ctx || !bus) return null;
    if (!voices) voices = createVoices(ctx, bus);
    return voices;
  };

  const playShot = (shot: OneShotVoice) => {
    if (muted || !armed) return;
    const ctx = graph.context;
    const bus = graph.muffleBus;
    if (!ctx || !bus) return;
    shot(ctx, bus, ctx.currentTime);
  };

  const setBedTargets = (snapshot: EngineSnapshot, fadeIn: number, fadeOut: number) => {
    const v = ensureVoices();
    if (!v) return;
    applyBedMix(v, bedsForStage(snapshot.stageId), fadeIn, fadeOut);
  };

  const setHoldBedMix = (snapshot: EngineSnapshot, p: number, fade: number | null) => {
    const v = ensureVoices();
    if (!v) return;
    const to = nextStageAfterHold(snapshot.stageId);
    if (!to) return;
    const mix = holdCrossfadeBeds(snapshot.stageId, to, p);
    applyBedMix(v, mix, fade ?? 0, fade ?? 0);
  };

  const frame = (snapshot: EngineSnapshot, _dt: number) => {
    void _dt;
    const nextMuted = !snapshot.soundOn;
    if (nextMuted !== muted) {
      muted = nextMuted;
      graph.setMuted(muted);
    }

    const unlocked = graph.context !== null;
    if (unlocked && !wasUnlocked) {
      armed = true;
      setBedTargets(snapshot, BED_FADE_IN_S, BED_FADE_OUT_S);
    }
    wasUnlocked = unlocked;

    const events = diffAudioEvents(prev, snapshot, { visitedStages: visited, stackChipTotal });

    for (const event of events) {
      switch (event.type) {
        case 'stageEntered':
          visited.add(event.stageId);
          setBedTargets(snapshot, BED_FADE_IN_S, BED_FADE_OUT_S);
          if (event.first) {
            const v = ensureVoices();
            if (v) playShot(v.playTick);
          }
          break;
        case 'holdStart':
          holdStage = snapshot.stageId;
          ensureVoices()?.holdSweep.start(event.progress, holdDurationSec);
          setHoldBedMix(snapshot, event.progress, null);
          break;
        case 'holdCancel':
          ensureVoices()?.holdSweep.stop(HOLD_SWEEP_OUT_S);
          setBedTargets(snapshot, HOLD_CANCEL_BED_S, HOLD_CANCEL_BED_S);
          holdStage = '';
          break;
        case 'holdComplete':
          ensureVoices()?.holdSweep.stop(HOLD_SWEEP_OUT_S);
          if (holdStage) {
            const to = nextStageAfterHold(holdStage);
            const v = ensureVoices();
            if (v && to) applyBedMix(v, bedsForStage(to), HOLD_COMPLETE_BED_S, HOLD_COMPLETE_BED_S);
          }
          holdStage = '';
          break;
        case 'strokeAccepted':
          playShot(playLoader);
          break;
        case 'shatterBreak': {
          const v = ensureVoices();
          if (v) playShot(v.playGlass);
          break;
        }
        case 'tunnelStart': {
          const v = ensureVoices();
          if (v) playShot(v.playTunnel);
          break;
        }
        case 'coin': {
          const v = ensureVoices();
          if (v) playShot(v.playCoin);
          break;
        }
        default:
          break;
      }
    }

    if (snapshot.gate?.holding && holdStage === snapshot.stageId) {
      setHoldBedMix(snapshot, snapshot.gate.holdProgress, null);
    }

    prev = snapshot;
  };

  const setMuffle = (open: boolean) => {
    muffleSources = Math.max(0, muffleSources + (open ? 1 : -1));
    graph.setMuffle(muffleSources > 0 ? 1 : 0);
  };

  const dispose = () => {
    if (voices) {
      for (const bed of Object.values(voices.beds)) bed.stop();
      voices.holdSweep.stop(0);
      voices = null;
    }
    prev = null;
    visited.clear();
  };

  return { frame, setMuffle, dispose };
}