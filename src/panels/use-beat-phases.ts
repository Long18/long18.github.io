import { useEffect, useRef, useState } from 'react';

import type { BeatItem } from './stage-view-model';

export type BeatPhase = 'in' | 'out';
export type PhasedBeat = { beat: BeatItem; phase: BeatPhase };

export const BEAT_EXIT_MS = 300;

/**
 * Keeps each wanted beat mounted as `in`, and a beat that stops being wanted as `out` for the exit time
 * (0 with reduced motion), so arrival and exit play on the clock, not on scroll.
 */
export function useBeatPhases(wanted: readonly BeatItem[], reducedMotion: boolean): PhasedBeat[] {
  const [shown, setShown] = useState<PhasedBeat[]>([]);
  const timers = useRef(new Map<string, number>());
  const key = wanted.map((beat) => beat.id).join('|');

  // Adjusting state while rendering (React's pattern for state derived from a changed input).
  const [seen, setSeen] = useState('');
  if (seen !== key) {
    const live = new Set(wanted.map((beat) => beat.id));
    setSeen(key);
    setShown((prev) => [
      ...wanted.map((beat): PhasedBeat => ({ beat, phase: 'in' })),
      ...prev.filter((entry) => !live.has(entry.beat.id)).map((entry): PhasedBeat => ({ beat: entry.beat, phase: 'out' })),
    ]);
  }

  useEffect(() => {
    const leaving = new Set(shown.filter((entry) => entry.phase === 'out').map((entry) => entry.beat.id));
    for (const [id, timer] of timers.current) {
      if (leaving.has(id)) continue;
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    for (const id of leaving) {
      if (timers.current.has(id)) continue;
      timers.current.set(
        id,
        window.setTimeout(() => {
          timers.current.delete(id);
          setShown((prev) => prev.filter((entry) => entry.beat.id !== id));
        }, reducedMotion ? 0 : BEAT_EXIT_MS),
      );
    }
  }, [shown, reducedMotion]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((timer) => window.clearTimeout(timer));
  }, []);
  return shown;
}
