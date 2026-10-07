import type { ExperienceSnapshot } from '../core/snapshot';

const NOTE: Record<string, number> = {
  '1': 196,
  '2': 247,
  '3': 165,
  '4': 220,
  '5': 294,
};

/** Root used by the stage-view test. The bed itself plays a quiet chord around softer partials. */
export function bedFrequency(stageId: string): number {
  return NOTE[stageId] ?? NOTE['1'];
}

/** Port's mood partials, trimmed to three voices so a single sub sine is not the whole bed. */
const PARTIALS: Record<string, number[]> = {
  '1': [130.81, 164.81, 196],
  '2': [174.61, 220, 261.63],
  '3': [174.61, 220, 261.63],
  // An octave above Port's sub drone. 73 Hz rattles laptop speakers.
  '4': [110, 146.83, 196],
  '5': [110, 146.83, 196],
};

const VOICE_GAIN = [0.22, 0.14, 0.08];
const MASTER = 0.012;

function partialsFor(stageId: string): number[] {
  return PARTIALS[stageId] ?? PARTIALS['1'];
}

export function createStageBed() {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let voices: OscillatorNode[] = [];
  let stageId = '';
  let soundOn = false;

  const retune = (next: string) => {
    if (!context) return;
    const freqs = partialsFor(next);
    voices.forEach((osc, index) => {
      osc.frequency.setTargetAtTime(freqs[index] ?? freqs[0], context!.currentTime, 0.4);
    });
  };

  return {
    unlock() {
      if (context) {
        void context.resume();
        return;
      }
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0;
      const lowpass = context.createBiquadFilter();
      lowpass.type = 'lowpass';
      lowpass.frequency.value = 1200;
      lowpass.Q.value = 0.4;
      const freqs = partialsFor(stageId || '1');
      voices = freqs.map((freq, index) => {
        const osc = context!.createOscillator();
        const voice = context!.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        osc.detune.value = index % 2 === 0 ? -6 : 6;
        voice.gain.value = VOICE_GAIN[index] ?? 0.1;
        osc.connect(voice);
        voice.connect(lowpass);
        osc.start();
        return osc;
      });
      lowpass.connect(master);
      master.connect(context.destination);
      master.gain.setTargetAtTime(soundOn ? MASTER : 0, context.currentTime, 0.2);
    },
    sync(snapshot: ExperienceSnapshot) {
      const nextOn = snapshot.soundOn && snapshot.phase === 'running';
      if (snapshot.stageId === stageId && nextOn === soundOn) return;
      stageId = snapshot.stageId;
      soundOn = nextOn;
      if (!context || !master) return;
      retune(stageId);
      master.gain.setTargetAtTime(soundOn ? MASTER : 0, context.currentTime, 0.25);
    },
    stop() {
      if (!context) return;
      voices.forEach((osc) => osc.stop());
      void context.close();
      context = null;
      master = null;
      voices = [];
    },
  };
}
