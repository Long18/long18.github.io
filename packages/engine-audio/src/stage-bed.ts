import type { ExperienceSnapshot } from '@long18/engine-core/snapshot';
import { createAudioGraph, type AudioGraph } from '@long18/engine-audio/audio-graph';
import { getStageBed, type StageBed, type BedLayer } from '@long18/engine-audio/beds';
import type { DuckingController } from '@long18/engine-audio/ducking';

interface ActiveVoice {
  osc: OscillatorNode;
  gain: GainNode;
  lfo?: {
    osc: OscillatorNode;
    gain: GainNode;
    target: 'frequency' | 'gain';
  };
}

/** Layered stage bed using AudioGraph: ambient + tone + texture per stage. */
export function createStageBed(ducking: DuckingController): {
  unlock: () => void;
  sync: (snapshot: ExperienceSnapshot) => void;
  stop: () => void;
} {
  let graph: AudioGraph | null = null;
  let stageId = '';
  let soundOn = false;
  let currentBed: StageBed | null = null;
  let ambientVoices: ActiveVoice[] = [];
  let toneVoices: ActiveVoice[] = [];
  let textureVoices: ActiveVoice[] = [];
  let ambientGain: GainNode | null = null;
  let toneGain: GainNode | null = null;
  let textureGain: GainNode | null = null;

  const createVoices = (layers: BedLayer[], layerGain: GainNode, context: AudioContext): ActiveVoice[] => {
    return layers.map((layer) => {
      const osc = context.createOscillator();
      const voiceGain = context.createGain();
      osc.type = layer.type;
      osc.frequency.value = layer.frequency;
      osc.detune.value = layer.detune;
      voiceGain.gain.value = layer.gain;
      osc.connect(voiceGain);
      voiceGain.connect(layerGain);
      osc.start();

      let lfo: ActiveVoice['lfo'] = undefined;
      if (layer.lfo) {
        const lfoOsc = context.createOscillator();
        const lfoGain = context.createGain();
        lfoOsc.type = 'sine';
        lfoOsc.frequency.value = layer.lfo.rate;
        lfoGain.gain.value = layer.lfo.depth;
        lfoOsc.connect(lfoGain);
        if (layer.lfo.target === 'frequency') {
          lfoGain.connect(osc.frequency);
        } else {
          lfoGain.connect(voiceGain.gain);
        }
        lfoOsc.start();
        lfo = { osc: lfoOsc, gain: lfoGain, target: layer.lfo.target };
      }
      return { osc, gain: voiceGain, lfo };
    });
  };

  const stopVoices = (voices: ActiveVoice[]) => {
    voices.forEach((v) => {
      v.osc.stop();
      v.lfo?.osc.stop();
    });
    voices.length = 0;
  };

  const retune = (bed: StageBed) => {
    if (!graph || !graph.context) return;
    const ctx = graph.context;

    // Stop old voices
    stopVoices(ambientVoices);
    stopVoices(toneVoices);
    stopVoices(textureVoices);

    // Get the ducking bed gain (creates it if needed)
    const bedGain = ducking.getBedGain();
    if (!bedGain) return;

    // Create new layer gains if needed, connect through ducking bedGain
    if (!ambientGain) {
      ambientGain = ctx.createGain();
      ambientGain.gain.value = 1;
      ambientGain.connect(bedGain);
    }
    if (!toneGain) {
      toneGain = ctx.createGain();
      toneGain.gain.value = 1;
      toneGain.connect(bedGain);
    }
    if (!textureGain) {
      textureGain = ctx.createGain();
      textureGain.gain.value = 1;
      textureGain.connect(bedGain);
    }

    // Create new voices for each layer
    ambientVoices = createVoices(bed.ambient, ambientGain, ctx);
    toneVoices = createVoices(bed.tone, toneGain, ctx);
    textureVoices = createVoices(bed.texture, textureGain, ctx);

    // Update muffle filter for this stage
    graph.setMuffleFrequency(bed.muffleFrequency);
  };

  return {
    unlock() {
      if (graph) {
        void graph.unlock();
        return;
      }
      graph = createAudioGraph();
      graph.unlock();

      // Set master gain (will be controlled by sync via soundOn)
      graph.setMasterGain(0);
    },
    sync(snapshot: ExperienceSnapshot) {
      const nextOn = snapshot.soundOn && snapshot.phase === 'running';
      const nextStageId = snapshot.stageId;

      // No change
      if (stageId === nextStageId && soundOn === nextOn && currentBed) {
        if (graph) {
          graph.setMasterGain(nextOn ? currentBed.masterGain : 0);
        }
        return;
      }

      stageId = nextStageId;
      soundOn = nextOn;
      currentBed = getStageBed(stageId);

      if (!graph) return;

      // Retune to new stage's bed
      retune(currentBed);

      // Apply master gain with smooth ramp
      graph.setMasterGain(soundOn ? currentBed.masterGain : 0);
    },
    stop() {
      if (!graph) return;
      stopVoices(ambientVoices);
      stopVoices(toneVoices);
      stopVoices(textureVoices);
      ambientGain?.disconnect();
      toneGain?.disconnect();
      textureGain?.disconnect();
      ambientGain = null;
      toneGain = null;
      textureGain = null;
      graph.stop();
      graph = null;
      currentBed = null;
    },
  };
}

/** Back-compat: frequency for the stage's root note (used by tests). */
const NOTE: Record<string, number> = {
  '1': 196,
  '2': 247,
  '3': 165,
  '4': 220,
  '5': 294,
};

export function bedFrequency(stageId: string): number {
  return NOTE[stageId] ?? NOTE['1'];
}
