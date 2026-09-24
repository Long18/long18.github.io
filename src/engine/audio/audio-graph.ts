import {
  MUFFLE_Q,
  MUFFLE_OPEN_HZ,
  MUFFLE_RAMP_IN_S,
  MUFFLE_RAMP_OUT_S,
  MUTE_RAMP_IN_S,
  UNMUTE_RAMP_S,
  muffleCutoffHz,
} from './audio-config';

export type CreateAudioContext = () => AudioContext;

export type AudioGraph = {
  unlock: () => void;
  readonly context: AudioContext | null;
  readonly muffleBus: GainNode | null;
  readonly cleanBus: GainNode | null;
  setMuted: (on: boolean) => void;
  setMuffle: (amount: number) => void;
  suspend: () => Promise<void>;
  resume: () => Promise<void>;
  dispose: () => void;
};

const rampGain = (param: AudioParam, value: number, seconds: number, now: number) => {
  param.cancelScheduledValues(now);
  param.setValueAtTime(param.value, now);
  if (seconds > 0) param.linearRampToValueAtTime(value, now + seconds);
  else param.setValueAtTime(value, now);
};

export const createAudioGraph = (opts: { createContext: CreateAudioContext }): AudioGraph => {
  let ctx: AudioContext | null = null;
  let master: GainNode | null = null;
  let compressor: DynamicsCompressorNode | null = null;
  let lowpass: BiquadFilterNode | null = null;
  let muffleBus: GainNode | null = null;
  let cleanBus: GainNode | null = null;
  let unlocked = false;
  let muted = false;
  let muffleAmount = 0;

  const setMuffle = (amount: number) => {
    if (amount === muffleAmount) return;
    const seconds = amount > muffleAmount ? MUFFLE_RAMP_IN_S : MUFFLE_RAMP_OUT_S;
    muffleAmount = amount;
    if (!lowpass || !ctx) return;
    const target = Math.min(muffleCutoffHz(amount), ctx.sampleRate / 2);
    if (!unlocked) {
      lowpass.frequency.value = target;
      return;
    }
    const t = ctx.currentTime;
    const f = lowpass.frequency;
    f.cancelScheduledValues(t);
    f.setValueAtTime(Math.max(f.value, 20), t);
    f.exponentialRampToValueAtTime(target, t + seconds);
  };

  const unlock = () => {
    if (unlocked) return;
    ctx = opts.createContext();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 1;
    compressor = ctx.createDynamicsCompressor();
    master.connect(compressor);
    compressor.connect(ctx.destination);

    lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.Q.value = MUFFLE_Q;
    lowpass.frequency.value = Math.min(MUFFLE_OPEN_HZ, ctx.sampleRate / 2);

    muffleBus = ctx.createGain();
    muffleBus.connect(lowpass);
    lowpass.connect(master);

    cleanBus = ctx.createGain();
    cleanBus.connect(master);

    unlocked = true;
    if (muffleAmount !== 0) setMuffle(muffleAmount);
  };

  const setMuted = (on: boolean) => {
    muted = on;
    if (!master || !ctx) return;
    rampGain(master.gain, on ? 0 : 1, on ? MUTE_RAMP_IN_S : UNMUTE_RAMP_S, ctx.currentTime);
  };

  const suspend = () => (ctx ? ctx.suspend() : Promise.resolve());
  const resume = () => (ctx ? ctx.resume() : Promise.resolve());

  const dispose = () => {
    muffleBus?.disconnect();
    cleanBus?.disconnect();
    lowpass?.disconnect();
    master?.disconnect();
    compressor?.disconnect();
    void ctx?.close();
    ctx = null;
    master = null;
    compressor = null;
    lowpass = null;
    muffleBus = null;
    cleanBus = null;
    unlocked = false;
  };

  return {
    unlock,
    get context() {
      return ctx;
    },
    get muffleBus() {
      return muffleBus;
    },
    get cleanBus() {
      return cleanBus;
    },
    setMuted,
    setMuffle,
    suspend,
    resume,
    dispose,
  };
};