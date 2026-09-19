import {
  createProgressTween,
  DEFAULT_PROGRESS_TWEEN,
  type ProgressTweenConfig,
} from './progress-tween';
import type { LoadingState } from './loading-state';
import { stageGroupId } from './loading-types';
import {
  DEFAULT_WAIT_CAP,
  evaluateWaitCap,
  type WaitCapConfig,
} from './wait-cap';

export type LoadingDisplayConfig = {
  tween?: ProgressTweenConfig;
  waitCap?: WaitCapConfig;
};

export type LoadingDisplay = {
  tick: (dtSec: number, stageId: string) => void;
  loadProgress: () => number;
  bootGateOpen: () => boolean;
  stagePinned: (stageId: string) => boolean;
  pinnedStages: () => readonly string[];
};

export function createLoadingDisplay(
  loading: LoadingState,
  stageIds: readonly string[],
  config: LoadingDisplayConfig = {},
): LoadingDisplay {
  const tween = createProgressTween(config.tween ?? DEFAULT_PROGRESS_TWEEN);
  const waitCap = config.waitCap ?? DEFAULT_WAIT_CAP;
  let elapsedMs = 0;
  let lastStageId = '';

  const bootGateOpen = (): boolean =>
    evaluateWaitCap(elapsedMs, loading, stageIds, waitCap).open;

  const stagePinned = (stageId: string): boolean => {
    if (!bootGateOpen()) return false;
    if (!stageId) return false;
    return !loading.stageReady(stageId);
  };

  const pinnedStages = (): readonly string[] =>
    evaluateWaitCap(elapsedMs, loading, stageIds, waitCap).pinnedHintStages;

  const targetPercent = (stageId: string): number => {
    if (!bootGateOpen()) return loading.weightedProgress();
    if (stageId && stagePinned(stageId)) {
      return loading.groupProgress(stageGroupId(stageId));
    }
    return 100;
  };

  const tick = (dtSec: number, stageId: string): void => {
    if (dtSec > 0) elapsedMs += dtSec * 1000;
    if (stageId !== lastStageId) {
      lastStageId = stageId;
      tween.reset(tween.value());
    }
    tween.step(dtSec, targetPercent(stageId));
  };

  const loadProgress = (): number => tween.value();

  return { tick, loadProgress, bootGateOpen, stagePinned, pinnedStages };
}