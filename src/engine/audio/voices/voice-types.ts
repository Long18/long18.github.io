export type BedVoice = {
  start: (at?: number) => void;
  setLevel: (level: number, seconds: number | null) => void;
  stop: () => void;
};

export type OneShotVoice = (ctx: AudioContext, bus: AudioNode, at: number) => void;

export type DrawingLoopVoice = {
  start: (at?: number) => void;
  setSpeed: (speed: number) => void;
  stop: (fadeSeconds: number) => void;
};

export type HoldSweepVoice = {
  start: (progress: number, holdSeconds: number, at?: number) => void;
  stop: (fadeSeconds: number) => void;
};