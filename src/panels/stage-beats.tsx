import type { CSSProperties } from 'react';

import { depthOffset, DEPTH_K } from './depth-offset';
import { maxVisibleBeats, slotRect } from './beat-slots';
import { visibleBeats } from './beat-schedule';
import { BeatText } from './beat-text';
import { useBeatPhases } from './use-beat-phases';
import { useViewport } from './use-viewport';
import type { BeatItem } from './stage-view-model';

/** Short phrases in the corner slots; each arrives when its window opens and leaves when it closes. */
export function StageBeats({ beats, t, centered = false }: { beats: BeatItem[]; t: number; centered?: boolean }) {
  const { width, height, reducedMotion } = useViewport();
  // Zero's lines arrive one at a time in the middle of the screen: one slot, the latest start wins.
  const placed = centered ? beats.map((beat) => ({ ...beat, slot: 'tl' as const })) : beats;
  const phased = useBeatPhases(visibleBeats(placed, t, centered ? 1 : maxVisibleBeats(width)), reducedMotion);
  return (
    <div className="beats" data-centered={centered ? '' : undefined}>
      {phased.map(({ beat, phase }) => {
        const rect = centered ? { left: width * 0.1, top: height * 0.3, width: width * 0.8, height: height * 0.4 } : slotRect(beat.slot, width, height);
        return (
          <p
            className="beat"
            key={beat.id}
            data-slot={beat.slot}
            data-phase={phase}
            style={{
              left: rect.left,
              top: rect.top,
              width: rect.width,
              height: rect.height,
              '--depth-y': `${depthOffset(rect.top + rect.height / 2, height, DEPTH_K[beat.slot])}px`,
            } as CSSProperties}
          >
            <BeatText text={beat.text} lines={!centered} />
          </p>
        );
      })}
    </div>
  );
}
