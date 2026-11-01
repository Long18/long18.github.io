import { useEffect, useRef } from 'react';

import { useExperienceStore } from '../../../store/experience-store';
import { cutFires } from './cut-fires';

/** The paper veil above the stages (opacity from `--cover-veil`, written by `StageHost`) and the one-shot `cut` line. */
export function CoverLayer() {
  const cutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const cut = cutRef.current;
    if (!cut) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onEnd = () => cut.removeAttribute('data-play');
    cut.addEventListener('animationend', onEnd);
    let frame = 0;
    let prevIndex: number | null = null;
    const tick = () => {
      const { stageIndex } = useExperienceStore.getState().snapshot;
      if (stageIndex !== prevIndex) {
        if (!still && cutFires(prevIndex, stageIndex)) cut.setAttribute('data-play', '');
        prevIndex = stageIndex;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      cut.removeEventListener('animationend', onEnd);
    };
  }, []);

  return (
    <>
      <div ref={cutRef} className="cover-cut" aria-hidden="true" />
      <div className="cover-layer" aria-hidden="true" />
    </>
  );
}
