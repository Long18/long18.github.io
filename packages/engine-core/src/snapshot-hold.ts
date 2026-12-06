import type { HoldTimeline } from '@long18/engine-core/gates/hold';
import type { Phase } from '@long18/engine-core';

export type SnapshotHoldInput = {
  phase: Phase;
  gateShown: boolean;
  openingHold: HoldTimeline;
  stageHold: HoldTimeline | null;
  openingHolding: boolean;
  stageHolding: boolean;
};

/** Which hold the snapshot reports: the opening gate first, then the stage-end gate. */
export function snapshotHold(input: SnapshotHoldInput): { holdProgress: number; holding: boolean } {
  if (input.phase === 'gate') {
    return { holdProgress: input.openingHold.progress, holding: input.openingHolding };
  }
  if (!input.gateShown) return { holdProgress: 0, holding: false };
  return { holdProgress: input.stageHold?.progress ?? 0, holding: input.stageHolding };
}
