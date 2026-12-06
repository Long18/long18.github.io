import { idleHintKind } from '@long18/engine-core/experience-hint';
import { runExperienceRunningStep } from '@long18/engine-core/experience-running-step';
import type { HoldTimeline } from '@long18/engine-core/gates/hold';
import type { StageEnterHold } from '@long18/engine-core/stage-enter-hold';
import type { Scroll } from '@long18/engine-core/scroll';
import type { Phase } from '@long18/engine-core';

export type ExperienceStepHost = {
  phase: Phase;
  paused: boolean;
  narrow: boolean;
  scroll: Scroll;
  enterHold: StageEnterHold;
  openingHold: HoldTimeline;
  activeIndex: number;
  gateShown: boolean;
  stillMs: number;
  scrolled: boolean;
  stageHold: HoldTimeline | null;
  locateIndex: () => number;
  locateLocal: () => number;
  locateExplore: () => boolean;
  locateStageId: () => string;
  setPhase: (phase: Phase) => void;
  setStillMs: (ms: number) => void;
  setScrolled: (on: boolean) => void;
  setActiveIndex: (index: number) => void;
  setGateShown: (on: boolean) => void;
  setStageHold: (hold: HoldTimeline | null) => void;
  setStageHolding: (on: boolean) => void;
  passGate: () => void;
  bootTick: (dtSec: number, stageId: string) => {
    before: number;
    after: number;
    bootGate: boolean;
  };
};

export function stepExperience(host: ExperienceStepHost, dtMs: number): boolean {
  if (host.paused) return false;
  if (host.phase === 'loading') {
    const tick = host.bootTick(dtMs / 1000, host.locateStageId());
    let opened = false;
    // The cover opens only once the counter has reached 100, never mid-count.
    if (tick.bootGate && tick.after >= 100) {
      host.setPhase('gate');
      opened = true;
    }
    return tick.before !== tick.after || opened;
  }
  if (host.phase === 'gate') {
    const before = host.openingHold.progress;
    host.openingHold.step(dtMs / 1000);
    let passed = false;
    if (host.openingHold.completed) {
      host.passGate();
      passed = true;
    }
    return before !== host.openingHold.progress || passed;
  }
  const hintBefore = idleHintKind(host.phase, host.gateShown, host.stillMs, host.scrolled);
  const holdBefore = host.stageHold?.progress ?? 0;
  const run = runExperienceRunningStep({
    dtMs,
    narrow: host.narrow,
    activeIndex: host.activeIndex,
    gateShown: host.gateShown,
    stillMs: host.stillMs,
    scrolled: host.scrolled,
    scroll: host.scroll,
    enterHold: host.enterHold,
    stageHold: host.stageHold,
    locateIndex: host.locateIndex,
    locateLocal: host.locateLocal,
    locateExplore: host.locateExplore,
  });
  host.setStillMs(run.stillMs);
  host.setScrolled(run.scrolled);
  host.setActiveIndex(run.activeIndex);
  host.setGateShown(run.gateShown);
  host.setStageHold(run.stageHold);
  if (run.stageHoldingReset) host.setStageHolding(false);
  const hintAfter = idleHintKind(host.phase, host.gateShown, run.stillMs, run.scrolled);
  return run.moved || hintBefore !== hintAfter || holdBefore !== (run.stageHold?.progress ?? 0);
}