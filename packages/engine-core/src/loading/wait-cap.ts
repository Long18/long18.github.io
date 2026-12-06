import type { LoadingState } from './loading-state';

export type WaitCapConfig = {
  capMs: number;
};

export const DEFAULT_WAIT_CAP: WaitCapConfig = {
  capMs: 8000,
};

export type WaitCapResult = {
  open: boolean;
  pinnedHintStages: string[];
};

export function evaluateWaitCap(
  elapsedMs: number,
  loading: LoadingState,
  stageIds: readonly string[],
  config: WaitCapConfig = DEFAULT_WAIT_CAP,
): WaitCapResult {
  const criticalReady = loading.groupProgress('critical') >= 100;
  const open = criticalReady || elapsedMs >= config.capMs;
  const pinnedHintStages = stageIds.filter((id) => !loading.stageReady(id));
  return { open, pinnedHintStages };
}