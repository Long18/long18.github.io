import type { BedId } from './voices/voice-levels';

export type BedTarget = { id: BedId; share: number };

const STAGE_ORDER = [
  'press-start',
  'player',
  'shipped',
  'stack',
  'timeline',
  'explore',
] as const;

const MOOD_HOLDS: ReadonlyArray<{ from: (typeof STAGE_ORDER)[number]; to: (typeof STAGE_ORDER)[number] }> = [
  { from: 'press-start', to: 'player' },
  { from: 'stack', to: 'timeline' },
];

export const BED_FADE_OUT_S = 1.5;
export const BED_FADE_IN_S = 2;

const mergeMap = new Map<BedId, number>();
const mergeOut: BedTarget[] = [];

export function bedsForStage(stageId: string): BedTarget[] {
  switch (stageId) {
    case 'press-start':
      return [{ id: 'gate', share: 1 }];
    case 'player':
      return [{ id: 's1', share: 1 }];
    case 'shipped':
    case 'stack':
      return [{ id: 's23', share: 1 }];
    case 'timeline':
      return [{ id: 's45', share: 1 }];
    case 'explore':
      return [
        { id: 's45', share: 0.6 },
        { id: 's5', share: 1 },
      ];
    default:
      return [];
  }
}

export function holdMoodCrossfade(fromStage: string, toStage: string): boolean {
  return MOOD_HOLDS.some((pair) => pair.from === fromStage && pair.to === toStage);
}

export function nextStageAfterHold(stageId: string): string | null {
  const index = STAGE_ORDER.indexOf(stageId as (typeof STAGE_ORDER)[number]);
  if (index < 0 || index >= STAGE_ORDER.length - 1) return null;
  return STAGE_ORDER[index + 1];
}

const mergeShares = (left: BedTarget[], right: BedTarget[], rightWeight: number): BedTarget[] => {
  mergeMap.clear();
  for (const bed of left) {
    mergeMap.set(bed.id, (mergeMap.get(bed.id) ?? 0) + bed.share * (1 - rightWeight));
  }
  for (const bed of right) {
    mergeMap.set(bed.id, (mergeMap.get(bed.id) ?? 0) + bed.share * rightWeight);
  }
  mergeOut.length = 0;
  for (const [id, share] of mergeMap) {
    mergeOut.push({ id, share });
  }
  return mergeOut;
};

export function holdCrossfadeBeds(fromStage: string, toStage: string, progress: number): BedTarget[] {
  if (!holdMoodCrossfade(fromStage, toStage)) return bedsForStage(fromStage);
  const p = progress < 0 ? 0 : progress > 1 ? 1 : progress;
  return mergeShares(bedsForStage(fromStage), bedsForStage(toStage), p);
}