import type { Slot } from './beat-slots';

export type ScheduledBeat = { readonly id: string; readonly start: number; readonly end: number; readonly slot: Slot };

/**
 * Beats shown at progress `t`: those whose window holds `t` (the last one holds its end), one per slot
 * (the later start wins), at most `max` of them (the latest starts win).
 */
export function visibleBeats<T extends ScheduledBeat>(beats: readonly T[], t: number, max: number): T[] {
  const live = beats.filter((b) => t >= b.start && (t < b.end || (b.end >= 1 && t >= 1)));
  const bySlot = new Map<Slot, T>();
  for (const beat of live) {
    const held = bySlot.get(beat.slot);
    if (!held || beat.start >= held.start) bySlot.set(beat.slot, beat);
  }
  return [...bySlot.values()].sort((a, b) => b.start - a.start).slice(0, max).reverse();
}
