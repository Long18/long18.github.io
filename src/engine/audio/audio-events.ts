import type { EngineSnapshot } from '../core/engine/snapshot';
import { stackConfigBase } from '../stages/stack/stack-config';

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

const diffScratch: AudioEvent[] = [];

function stackActiveChipCount(localProgress: number, total: number): number {
  const { from, to } = stackConfigBase.beats.coins;
  if (localProgress < from) return 0;
  if (localProgress >= to) return total;
  const span = to - from;
  const step = span / Math.max(total, 1);
  return Math.min(total, 1 + Math.floor((localProgress - from) / step));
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
  out: AudioEvent[] = diffScratch,
): AudioEvent[] {
  out.length = 0;
  const visited = opts.visitedStages ?? new Set<string>();

  if (!prev || prev.stageId !== next.stageId) {
    const first = !visited.has(next.stageId);
    out.push({ type: 'stageEntered', stageId: next.stageId, first });
  }

  const pg = prev?.gate;
  const ng = next.gate;
  if (pg && ng) {
    if (!pg.holding && ng.holding) {
      out.push({ type: 'holdStart', progress: ng.holdProgress });
    }
    if (pg.holding && !ng.holding && ng.holdProgress < 1 && pg.holdProgress < 1) {
      out.push({ type: 'holdCancel' });
    }
    if (pg.holdProgress < 1 && ng.holdProgress >= 1) {
      out.push({ type: 'holdComplete' });
    }
    if (!pg.strokeAccepted && ng.strokeAccepted) {
      out.push({ type: 'strokeAccepted' });
    }
  }

  if (handoverFirstFrame(prev, next, 'shatter')) out.push({ type: 'shatterBreak' });
  if (handoverFirstFrame(prev, next, 'tunnel')) out.push({ type: 'tunnelStart' });

  const chipTotal = opts.stackChipTotal ?? 0;
  if (next.stageId === 'stack' && chipTotal > 0) {
    const after = stackActiveChipCount(next.localProgress, chipTotal);
    const before = prev?.stageId === 'stack' ? stackActiveChipCount(prev.localProgress, chipTotal) : 0;
    if (after > before) out.push({ type: 'coin' });
  }

  return out;
}