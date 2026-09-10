import type { StageContent } from '../../content/stages';
import { STAGES } from '../../content/stages';

const TICK_GAP_PX = 12;
const RULER_WINDOW_PX = 300;
export const RULER_TICKS_PER_WINDOW = RULER_WINDOW_PX / TICK_GAP_PX;

const REF_TOTAL_VH = STAGES.reduce((sum, stage) => sum + stage.lengthVh, 0);
const REF_TICK_COUNT = 120;

export type RulerTickMajor = {
  stageId: string;
  at: number;
  level: string;
};

export type RulerTimelineBar = {
  stageId: string;
  weight: number;
};

export type RulerTicksLayout = {
  tickCount: number;
  tickGapPx: number;
  windowPx: number;
  majors: RulerTickMajor[];
  bars: RulerTimelineBar[];
  jumpStageIds: string[];
};

function effectiveLength(lengthVh: number, narrow: boolean): number {
  return lengthVh * (narrow ? 0.7 : 1);
}

function distributeTicks(lengths: number[], totalTicks: number): number[] {
  const span = lengths.reduce((a, b) => a + b, 0);
  if (span === 0 || lengths.length === 0) return [];
  if (totalTicks < lengths.length) {
    return lengths.map((_, i) => (i < totalTicks ? 1 : 0));
  }

  const exact = lengths.map((length) => (length / span) * totalTicks);
  const ticks = exact.map((value) => Math.max(1, Math.floor(value)));
  let remaining = totalTicks - ticks.reduce((a, b) => a + b, 0);
  const order = exact
    .map((value, index) => ({ index, frac: value - Math.floor(value) }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; remaining > 0 && i < order.length; i += 1) {
    ticks[order[i].index] += 1;
    remaining -= 1;
  }
  while (remaining > 0) {
    const min = Math.min(...ticks);
    const index = ticks.indexOf(min);
    ticks[index] += 1;
    remaining -= 1;
  }
  return ticks;
}

function stageLevel(jumpIndex: number): string {
  return String(jumpIndex + 1).padStart(2, '0');
}

export function rulerTicks(
  stages: readonly StageContent[],
  narrow: boolean,
): RulerTicksLayout {
  const lengths = stages.map((stage) =>
    effectiveLength(stage.lengthVh, narrow),
  );
  const total = lengths.reduce((a, b) => a + b, 0);
  const tickCount = Math.max(
    RULER_TICKS_PER_WINDOW,
    Math.round((total / REF_TOTAL_VH) * REF_TICK_COUNT),
  );
  const perStageTicks = distributeTicks(lengths, tickCount);

  let jumpIndex = 0;
  let tickCursor = 0;
  const majors: RulerTickMajor[] = [];
  const bars: RulerTimelineBar[] = [];
  const jumpStageIds: string[] = [];

  stages.forEach((stage, index) => {
    const weight = total === 0 ? 1 : lengths[index] / total;
    bars.push({ stageId: stage.id, weight });
    if (stage.kind === 'stage') {
      majors.push({
        stageId: stage.id,
        at: tickCount === 0 ? 0 : tickCursor / tickCount,
        level: stageLevel(jumpIndex),
      });
      jumpStageIds.push(stage.id);
      jumpIndex += 1;
    }
    tickCursor += perStageTicks[index] ?? 0;
  });

  return {
    tickCount,
    tickGapPx: TICK_GAP_PX,
    windowPx: RULER_WINDOW_PX,
    majors,
    bars,
    jumpStageIds,
  };
}