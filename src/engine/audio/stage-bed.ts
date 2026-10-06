import type { ExperienceSnapshot } from '../core/snapshot';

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

export function createStageBed() {
  let context: AudioContext | null = null;
  let gain: GainNode | null = null;
  let osc: OscillatorNode | null = null;
  let stageId = '';
  let soundOn = false;

  return {
    unlock() {
      if (context) {
        void context.resume();
        return;
      }
      context = new AudioContext();
      gain = context.createGain();
      gain.gain.value = 0;
      osc = context.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = bedFrequency(stageId || '1');
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start();
      gain.gain.setTargetAtTime(soundOn ? 0.03 : 0, context.currentTime, 0.08);
    },
    sync(snapshot: ExperienceSnapshot) {
      const nextOn = snapshot.soundOn && snapshot.phase === 'running';
      if (snapshot.stageId === stageId && nextOn === soundOn) return;
      stageId = snapshot.stageId;
      soundOn = nextOn;
      if (!context || !gain || !osc) return;
      osc.frequency.setTargetAtTime(bedFrequency(stageId), context.currentTime, 0.08);
      gain.gain.setTargetAtTime(soundOn ? 0.03 : 0, context.currentTime, 0.08);
    },
    stop() {
      if (!osc || !context) return;
      osc.stop();
      void context.close();
      context = null;
      osc = null;
    },
  };
}
