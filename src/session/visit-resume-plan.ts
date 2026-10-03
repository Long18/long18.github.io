import { OPENING_GATE_ID } from '../engine/core/engine/stage-advance';
import type { VisitMemory } from './visit-memory';

export type VisitResumePlan = {
  stageId: string;
  soundOn: boolean;
};

export function planVisitResume(
  memory: VisitMemory | null,
  stageIds: readonly string[],
): VisitResumePlan | null {
  if (!memory) return null;
  if (!stageIds.includes(memory.lastStage)) return null;
  if (memory.lastStage === OPENING_GATE_ID) return null;
  return {
    stageId: memory.lastStage,
    soundOn: !memory.muted,
  };
}