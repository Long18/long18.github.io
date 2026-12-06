/** Web Audio graph: master gain + muffle bus (low-pass filter). Pure TS, no Three/React/DOM. */

export type AudioGraph = {
  /** AudioContext (created lazily on first unlock). */
  context: AudioContext | null;
  /** Master gain — final output level. */
  master: GainNode | null;
  /** Direct path: source → master → destination. */
  direct: GainNode | null;
  /** Muffle bus: source → lowpass → master → destination. */
  muffle: {
    /** Gain feeding into the low-pass filter. */
    input: GainNode | null;
    /** Low-pass filter (the muffle effect). */
    filter: BiquadFilterNode | null;
    /** Gain after the filter, before master. */
    output: GainNode | null;
  };
  /** Current routing: 'direct' or 'muffle'. */
  route: 'direct' | 'muffle';
  /** Initialise / resume the AudioContext and build the graph. */
  unlock: () => void;
  /** Switch routing between direct and muffle bus. */
  setRoute: (route: 'direct' | 'muffle') => void;
  /** Set master gain (0..1). */
  setMasterGain: (gain: number) => void;
  /** Set muffle filter frequency (Hz). */
  setMuffleFrequency: (hz: number) => void;
  /** Set muffle filter Q. */
  setMuffleQ: (q: number) => void;
  /** Release all audio resources. */
  stop: () => void;
};

/** Create the audio graph. Call unlock() before connecting any sources. */
export function createAudioGraph(): AudioGraph {
  let context: AudioContext | null = null;
  let master: GainNode | null = null;
  let direct: GainNode | null = null;
  let muffleInput: GainNode | null = null;
  let muffleFilter: BiquadFilterNode | null = null;
  let muffleOutput: GainNode | null = null;
  let route: 'direct' | 'muffle' = 'direct';

  const build = () => {
    if (context) return;
    context = new AudioContext();

    master = context.createGain();
    master.gain.value = 1;
    master.connect(context.destination);

    // Direct path (bypass muffle)
    direct = context.createGain();
    direct.gain.value = 1;
    direct.connect(master);

    // Muffle bus: input → lowpass → output → master
    muffleInput = context.createGain();
    muffleInput.gain.value = 1;

    muffleFilter = context.createBiquadFilter();
    muffleFilter.type = 'lowpass';
    muffleFilter.frequency.value = 800; // default muffle frequency
    muffleFilter.Q.value = 1;

    muffleOutput = context.createGain();
    muffleOutput.gain.value = 1;

    muffleInput.connect(muffleFilter);
    muffleFilter.connect(muffleOutput);
    muffleOutput.connect(master);

    // Start on direct route
    direct.gain.value = 1;
    muffleInput.gain.value = 0;
  };

  return {
    get context() {
      return context;
    },
    get master() {
      return master;
    },
    get direct() {
      return direct;
    },
    get muffle() {
      return { input: muffleInput, filter: muffleFilter, output: muffleOutput };
    },
    get route() {
      return route;
    },
    unlock() {
      build();
      if (context!.state === 'suspended') {
        void context!.resume();
      }
    },
    setRoute(next: 'direct' | 'muffle') {
      if (!context || route === next) return;
      route = next;
      const now = context.currentTime;
      if (next === 'direct') {
        direct!.gain.setTargetAtTime(1, now, 0.02);
        muffleInput!.gain.setTargetAtTime(0, now, 0.02);
      } else {
        direct!.gain.setTargetAtTime(0, now, 0.02);
        muffleInput!.gain.setTargetAtTime(1, now, 0.02);
      }
    },
    setMasterGain(gain: number) {
      if (!master) return;
      const clamped = Math.max(0, Math.min(1, gain));
      master.gain.setTargetAtTime(clamped, context!.currentTime, 0.02);
    },
    setMuffleFrequency(hz: number) {
      if (!muffleFilter) return;
      muffleFilter.frequency.setTargetAtTime(Math.max(20, Math.min(20000, hz)), context!.currentTime, 0.02);
    },
    setMuffleQ(q: number) {
      if (!muffleFilter) return;
      muffleFilter.Q.setTargetAtTime(Math.max(0.1, Math.min(20, q)), context!.currentTime, 0.02);
    },
    stop() {
      if (!context) return;
      direct?.disconnect();
      muffleInput?.disconnect();
      muffleFilter?.disconnect();
      muffleOutput?.disconnect();
      master?.disconnect();
      void context.close();
      context = null;
      master = null;
      direct = null;
      muffleInput = null;
      muffleFilter = null;
      muffleOutput = null;
      route = 'direct';
    },
  };
}
