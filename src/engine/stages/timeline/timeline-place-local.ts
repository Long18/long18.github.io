import { timelineConfigBase } from './timeline-config';

function clamp01(value: number): number {
  if (value < 0) return 0;
  if (value > 1) return 1;
  return value;
}

export function timelineLocalForPlace(placeIndex: number, entryCount: number): number {
  const { entryFrom, entryTo } = timelineConfigBase.beats;
  if (entryCount <= 1) return entryFrom;
  const span = entryTo - entryFrom;
  const u = clamp01(placeIndex / (entryCount - 1));
  return entryFrom + u * span;
}