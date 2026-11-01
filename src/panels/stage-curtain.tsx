import { useEffect, useRef, useState } from 'react';

import { scrambleTo, useReveal } from '../motion';
import { curtainCounter } from './curtain-counter';
import '../styles/stage-curtain.css';

/** Time the title stays mounted: past the handover's rise (1.1 s) so the paper has cleared before it goes. */
const CURTAIN_MS = 1400;

/**
 * Names the stage that has just arrived on the paper veil: the title scrambles in and holds while the veil
 * is dense (opacity follows `--cover-veil`), then the veil and the title clear together. Mount it keyed by stage.
 */
export function StageCurtain({ stageId, title }: { stageId: string; title: string }) {
  const [done, setDone] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);
  useReveal(ref, (el) => scrambleTo(el, title, { duration: 0.7 }), [title]);
  useEffect(() => {
    const timer = window.setTimeout(() => setDone(true), CURTAIN_MS);
    return () => window.clearTimeout(timer);
  }, []);
  if (done) return null;
  return (
    <div className="stage-curtain" aria-hidden="true">
      <p key={title} ref={ref} className="stage-curtain__title">
        {title}
      </p>
      <p className="stage-curtain__counter ink-label">{curtainCounter(stageId)}</p>
    </div>
  );
}
