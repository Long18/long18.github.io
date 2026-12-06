import { useEffect, useRef } from 'react';

import { translate, type Locale } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';
import { zeroUrl } from '@long18/engine-world/zero/zero-assets';
import { startFrost } from './zero-frost';
import { startRing } from './zero-ring';

/** Zero's opening gate: frost over the screen, a label, and a pointer that wipes the ice; a drawn circle opens the page. */
export function ZeroGate({ locale }: { locale: Locale }) {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const send = useExperienceStore((state) => state.send);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shown = phase !== 'loading';
  const open = shown && phase !== 'gate';

  useEffect(() => {
    const el = canvas.current;
    if (!el || open) return;
    const stopFrost = startFrost(el, send);
    const ring = el.parentElement?.querySelector<HTMLElement>('.zgate__ring');
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stopRing = ring && !still ? startRing(ring, el.parentElement?.querySelector<HTMLElement>('.zgate__handle') ?? null) : undefined;
    return () => {
      stopFrost();
      stopRing?.();
    };
  }, [shown, open, send]);

  if (phase === 'loading') return null;
  return (
    <div className="zgate" data-open={open ? '' : undefined}>
      <canvas ref={canvas} className="zgate__frost" aria-hidden="true" />
      <span className="zgate__dot" aria-hidden="true" />
      <div className="zgate__ring" aria-hidden="true" />
      <span className="zgate__handle" aria-hidden="true" />
      <p className="zgate__label" role="status">
        {translate(locale, 'hud.gate.draw')}
      </p>
      <span className="zgate__burst" aria-hidden="true" />
      {open ? <video className="zgate__star" src={zeroUrl('videos/star_animation_720.mp4')} autoPlay muted playsInline aria-hidden="true" /> : null}
    </div>
  );
}
