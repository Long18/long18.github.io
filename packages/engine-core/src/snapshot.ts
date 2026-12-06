export type Phase = 'loading' | 'gate' | 'running' | 'jumping';
export type SceneTone = 'dark' | 'light';
export type QualityTier = 'low' | 'medium' | 'high';
export type HintKind = 'scroll' | 'hold';

export type GateSnapshot = {
  shown: boolean;
  holdProgress: number;
  holding: boolean;
  cover: string | null;
  /** True for exactly one frame when the circle stroke is accepted. */
  strokeAccepted: boolean;
};

export type HandoverSnapshot = {
  cover: string;
  t: number;
  swapped: boolean;
};

/** Read-only facts the interface may render. The core is the only writer. */
export type ExperienceSnapshot = {
  phase: Phase;
  loadProgress: number;
  stageId: string;
  stageIndex: number;
  totalProgress: number;
  localProgress: number;
  gate: GateSnapshot | null;
  handover: HandoverSnapshot | null;
  hint: HintKind | null;
  tier: QualityTier;
  soundOn: boolean;
  audioOff: boolean;
  sceneTone: SceneTone;
  /** Smoothed scroll speed in vh per second, signed (see scroll-velocity.ts). */
  scrollVelocity: number;
};

export type LoadGroup = 'critical' | `stage:${string}` | `late:${string}`;

export type Intent =
  | { type: 'scrollBy'; delta: number }
  | { type: 'holdStart' }
  | { type: 'holdEnd' }
  | { type: 'next' }
  | { type: 'jumpTo'; stageId: string }
  | { type: 'setSound'; on: boolean }
  | { type: 'setAudioOff'; on: boolean }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'sceneReady' }
  | { type: 'loadAdd'; id: string; weight?: number; group?: LoadGroup }
  | { type: 'loadDone'; id: string }
  | { type: 'strokeSample'; x: number; y: number; t: number }
  | { type: 'strokeEnd' };
