import type { Phase } from '../engine/core/snapshot';

export type HudDataState = 'loading' | 'gate' | 'running' | 'menu';

/** `menu` is the only interface-owned flag. Every other state comes from the snapshot. */
export function hudDataState(phase: Phase, menuOpen: boolean): HudDataState {
  if (menuOpen) return 'menu';
  if (phase === 'loading') return 'loading';
  if (phase === 'gate') return 'gate';
  return 'running';
}

export function formatLoadCount(progress: number): string {
  const value = Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return value < 100 ? String(value).padStart(2, '0') : '100';
}

/** Same ruler window the prototype writes each frame from the static major marks. */
export function rulerProgress(stageIndex: number, localProgress: number, marks: readonly number[]): number {
  const start = marks[stageIndex] ?? 0;
  const end = marks[stageIndex + 1] ?? 1;
  return start + localProgress * (end - start);
}
