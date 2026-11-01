import type { CSSProperties } from 'react';

import { depthOffset, DEPTH_K } from './depth-offset';
import { maxVisibleBeats, slotRect } from './beat-slots';
import { visibleBeats } from './beat-schedule';
import { BeatText } from './beat-text';
import { useBeatPhases } from './use-beat-phases';
import { useViewport } from './use-viewport';
import type { BeatItem } from './stage-view-model';

/** Short phrases in the corner slots; each arrives when its window opens and leaves when it closes. */
export function StageBeats({ beats, t }: { beats: BeatItem[]; t: number }) {
  const { width, height, reducedMotion } = useViewport();
  const phased = useBeatPhases(visibleBeats(beats, t, maxVisibleBeats(width)), reducedMotion);
  return (
    <div className="beats">
      {phased.map(({ beat, phase }) => {
        const rect = slotRect(beat.slot, width, height);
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
            <BeatText text={beat.text} />
          </p>
        );
      })}
    </div>
  );
}
