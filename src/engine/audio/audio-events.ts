import type { EngineSnapshot } from '../core/engine/snapshot';

/** Chip count when stage copy is not wired into the audio layer. */
export const DEFAULT_STACK_CHIP_TOTAL = 8;

export type AudioEvent =
  | { type: 'stageEntered'; stageId: string; first: boolean }
  | { type: 'holdStart'; progress: number }
  | { type: 'holdCancel' }
  | { type: 'holdComplete' }
  | { type: 'strokeAccepted' }
  | { type: 'shatterBreak' }
  | { type: 'tunnelStart' }
  | { type: 'coin' };

export type DiffAudioEventsOpts = {
  visitedStages?: ReadonlySet<string>;
  stackChipTotal?: number;
};

function stackActiveChipCount(localProgress: number, total: number): number {
  if (localProgress < 0.25) return 0;
  if (localProgress >= 0.7) return total;
  const span = 0.45;
  const step = span / Math.max(total, 1);
  return Math.min(total, 1 + Math.floor((localProgress - 0.25) / step));
}

function handoverFirstFrame(
  prev: EngineSnapshot | null,
  next: EngineSnapshot,
  cover: 'shatter' | 'tunnel',
): boolean {
  const hand = next.handover;
  if (!hand || hand.cover !== cover || hand.t <= 0) return false;
  const was = prev?.handover;
  if (!was || was.cover !== cover) return true;
  return was.t <= 0;
}

export function diffAudioEvents(
  prev: EngineSnapshot | null,
  next: EngineSnapshot,
  opts: DiffAudioEventsOpts = {},
): AudioEvent[] {
  const events: AudioEvent[] = [];
  const visited = opts.visitedStages ?? new Set<string>();

  if (!prev || prev.stageId !== next.stageId) {
    const first = !visited.has(next.stageId);
    events.push({ type: 'stageEntered', stageId: next.stageId, first });
  }

  const pg = prev?.gate;
  const ng = next.gate;
  if (pg && ng) {
    if (!pg.holding && ng.holding) {
      events.push({ type: 'holdStart', progress: ng.holdProgress });
    }
    if (pg.holding && !ng.holding && ng.holdProgress < 1 && pg.holdProgress < 1) {
      events.push({ type: 'holdCancel' });
    }
    if (pg.holdProgress < 1 && ng.holdProgress >= 1) {
      events.push({ type: 'holdComplete' });
    }
    if (!pg.strokeAccepted && ng.strokeAccepted) {
      events.push({ type: 'strokeAccepted' });
    }
  }

  if (handoverFirstFrame(prev, next, 'shatter')) events.push({ type: 'shatterBreak' });
  if (handoverFirstFrame(prev, next, 'tunnel')) events.push({ type: 'tunnelStart' });

  const chipTotal = opts.stackChipTotal ?? DEFAULT_STACK_CHIP_TOTAL;
  if (next.stageId === 'stack' && chipTotal > 0) {
    const after = stackActiveChipCount(next.localProgress, chipTotal);
    const before = prev?.stageId === 'stack' ? stackActiveChipCount(prev.localProgress, chipTotal) : 0;
    if (after > before) events.push({ type: 'coin' });
  }

  return events;
}