import { useEffect, useRef } from 'react';

import { COVER_SPECS, type CoverKind } from '../../core/covers/cover-kind';
import { useExperienceStore } from '../../../store/experience-store';
import { applyVars } from '../dom-stage-host';
import { coverVars } from './cover-vars';
import { cutFires } from './cut-fires';

const SCRIBBLE = 'M-5 8 L105 14 L-5 24 L105 32 L-5 42 L105 50 L-5 60 L105 68 L-5 78 L105 86 L-5 94 L105 100';

/** One full-screen layer above the stages; per frame it only writes CSS variables from the handover. */
export function CoverLayer() {
  const ref = useRef<HTMLDivElement>(null);
  const cutRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const cut = cutRef.current;
    if (!el || !cut) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const onEnd = () => cut.removeAttribute('data-play');
    cut.addEventListener('animationend', onEnd);
    let frame = 0;
    let prevIndex: number | null = null;
    const tick = () => {
      const { handover, stageIndex } = useExperienceStore.getState().snapshot;
      if (stageIndex !== prevIndex) {
        if (!still && cutFires(prevIndex, stageIndex)) cut.setAttribute('data-play', '');
        prevIndex = stageIndex;
      }
      const kind = handover && handover.cover in COVER_SPECS ? (handover.cover as CoverKind) : null;
      if (!kind || !handover || kind === 'cut') {
        if (!el.hidden) el.hidden = true;
      } else {
        if (el.hidden) el.hidden = false;
        if (el.dataset.cover !== kind) el.dataset.cover = kind;
        applyVars(el.style, coverVars(kind, handover.t));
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
      <div ref={ref} className="cover-layer" aria-hidden="true" hidden>
      <svg className="cover-scribble" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d={SCRIBBLE} pathLength="1" />
      </svg>
      </div>
    </>
  );
}
