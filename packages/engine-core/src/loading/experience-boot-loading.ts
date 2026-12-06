import { SEGMENTS } from '@long18/engine-core';
import { createLoadingDisplay, type LoadingDisplay } from './loading-display';
import { createLoadingState, type LoadingState } from './loading-state';
import { BOOT_CRITICAL_IDS } from './boot-unit-ids';
import type { LoadingGroup } from './loading-types';
import { DEFAULT_PROGRESS_TWEEN, type ProgressTweenConfig } from './progress-tween';

const FAST_VISIT_TWEEN: ProgressTweenConfig = { timeConstantSec: 0.07 };

export type ExperienceBootLoading = {
  state: LoadingState;
  display: LoadingDisplay;
  register: (id: string, options?: { weight?: number; group?: LoadingGroup }) => void;
  done: (id: string) => void;
};

export function createExperienceBootLoading(fastVisit: boolean): ExperienceBootLoading {
  const state = createLoadingState();
  for (const id of BOOT_CRITICAL_IDS) {
    state.register(id, { group: 'critical' });
  }
  const tween = fastVisit ? FAST_VISIT_TWEEN : DEFAULT_PROGRESS_TWEEN;
  const display = createLoadingDisplay(state, SEGMENTS.map((s) => s.id), { tween });
  return {
    state,
    display,
    register: (id, options) => state.register(id, options),
    done: (id) => state.done(id),
  };
}