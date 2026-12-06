import { gateSnapshotForPhase, idleHintKind } from '@long18/engine-core/experience-hint';
import { timelineLength } from '@long18/engine-core/segments';
import type { ExperienceSnapshot, GateSnapshot, Phase, QualityTier, SceneTone } from '@long18/engine-core';

export function buildExperienceSnapshot(fields: {
  phase: Phase;
  narrow: boolean;
  position: number;
  loadProgress: number;
  stageId: string;
  stageIndex: number;
  localProgress: number;
  sceneTone: SceneTone;
  gateShown: boolean;
  holdProgress: number;
  holding: boolean;
  cover: string | null;
  strokeAccepted: boolean;
  stillMs: number;
  scrolled: boolean;
  tier: QualityTier;
  soundOn: boolean;
  audioOff: boolean;
  scrollVelocity: number;
}): ExperienceSnapshot {
  const total = timelineLength(fields.narrow);
  const gate: GateSnapshot | null = gateSnapshotForPhase(
    fields.phase,
    fields.gateShown,
    fields.cover,
    fields.holdProgress,
    fields.holding,
    fields.strokeAccepted,
  );
  return {
    phase: fields.phase,
    loadProgress: fields.loadProgress,
    stageId: fields.stageId,
    stageIndex: fields.stageIndex,
    totalProgress: total === 0 ? 0 : fields.position / total,
    localProgress: fields.localProgress,
    gate,
    handover: null,
    hint: idleHintKind(fields.phase, fields.gateShown, fields.stillMs, fields.scrolled),
    tier: fields.tier,
    soundOn: fields.soundOn,
    audioOff: fields.audioOff,
    sceneTone: fields.sceneTone,
    scrollVelocity: fields.scrollVelocity,
  };
}