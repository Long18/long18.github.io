import type { CoverKind } from '@long18/engine-core/covers/cover-kind';
import type { QualityTier } from '@long18/engine-core/quality/quality-manager';

export type EnginePhase = 'loading' | 'gate' | 'running' | 'jumping';
export type EngineHint = 'scroll' | 'hold' | null;
export type SceneTone = 'dark' | 'light';

export type EngineGateSnapshot = {
  shown: boolean;
  holdProgress: number;
  strokeProgress: number;
  strokeDrawing: boolean;
  strokeNearComplete: boolean;
  strokeSpeed: number;
  strokeAccepted: boolean;
  holding: boolean;
  cover: CoverKind;
};

export type EngineHandoverSnapshot = {
  cover: CoverKind;
  t: number;
  swapped: boolean;
};

export type EngineSnapshot = {
  phase: EnginePhase;
  loadProgress: number;
  stageId: string;
  stageIndex: number;
  totalProgress: number;
  localProgress: number;
  gate: EngineGateSnapshot | null;
  handover: EngineHandoverSnapshot | null;
  hint: EngineHint;
  tier: QualityTier;
  soundOn: boolean;
  audioOff: boolean;
  sceneTone: SceneTone;
};

export type EngineIntent =
  | { type: 'scrollBy'; delta: number }
  | { type: 'holdStart' }
  | { type: 'holdEnd' }
  | { type: 'strokeSample'; x: number; y: number; t: number }
  | { type: 'strokeEnd' }
  | { type: 'next' }
  | { type: 'jumpTo'; stageId: string }
  | { type: 'setSound'; on: boolean }
  | { type: 'setAudioOff'; on: boolean }
  | { type: 'pause' }
  | { type: 'resume' }
  | { type: 'scrollToLocal'; stageId: string; t: number };

function gateEqual(
  a: EngineGateSnapshot | null,
  b: EngineGateSnapshot | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return (
    a.shown === b.shown &&
    a.holdProgress === b.holdProgress &&
    a.strokeProgress === b.strokeProgress &&
    a.strokeDrawing === b.strokeDrawing &&
    a.strokeNearComplete === b.strokeNearComplete &&
    a.strokeSpeed === b.strokeSpeed &&
    a.strokeAccepted === b.strokeAccepted &&
    a.holding === b.holding &&
    a.cover === b.cover
  );
}

function handoverEqual(
  a: EngineHandoverSnapshot | null,
  b: EngineHandoverSnapshot | null,
): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.cover === b.cover && a.t === b.t && a.swapped === b.swapped;
}

export function snapshotChanged(
  prev: EngineSnapshot | null,
  next: EngineSnapshot,
): boolean {
  if (!prev) return true;
  return (
    prev.phase !== next.phase ||
    prev.loadProgress !== next.loadProgress ||
    prev.stageId !== next.stageId ||
    prev.stageIndex !== next.stageIndex ||
    prev.totalProgress !== next.totalProgress ||
    prev.localProgress !== next.localProgress ||
    !gateEqual(prev.gate, next.gate) ||
    !handoverEqual(prev.handover, next.handover) ||
    prev.hint !== next.hint ||
    prev.tier !== next.tier ||
    prev.soundOn !== next.soundOn ||
    prev.audioOff !== next.audioOff ||
    prev.sceneTone !== next.sceneTone
  );
}

export function freezeSnapshot(snapshot: EngineSnapshot): EngineSnapshot {
  return Object.freeze({ ...snapshot });
}