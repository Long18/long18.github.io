import '../../styles/media-load-reveal.css';

import {
  Children,
  cloneElement,
  isValidElement,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

import { prefersReducedMotion } from '../../motion/reduced';
import {
  DISSOLVE_MS,
  MAX_DPR,
  acquireDissolveSlot,
  cellSizePx,
  easeOutCubic,
  hashSeed,
  paintDissolve,
  paintWaiting,
  pickVariant,
  releaseDissolveSlot,
  readPalette,
  sampleSource,
} from './pixel-dissolve';
import { MediaRevealOff } from './media-reveal-off';

type Phase = 'waiting' | 'dissolving' | 'ready';

function mediaReady(el: HTMLImageElement | HTMLVideoElement): boolean {
  if (el instanceof HTMLImageElement) return el.complete && el.naturalWidth > 0;
  return el.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
}

/**
 * Canvas cell dissolve while an img or video loads. Variant from `seed` (stable per media).
 * Reduced motion: paper fill until load, then show at once. Under `MediaRevealOff` the media renders as is.
 */
export function MediaLoadReveal({
  seed,
  children,
  className,
}: {
  seed: string;
  children: ReactNode;
  className?: string;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const off = useContext(MediaRevealOff);
  const [phase, setPhase] = useState<Phase>('waiting');
  const reduced = prefersReducedMotion();
  const variant = pickVariant(seed);
  const seedHash = hashSeed(seed);

  useEffect(() => {
    const root = rootRef.current;
    if (off || !root) return;
    const media = root.querySelector(':scope > img, :scope > video') as HTMLImageElement | HTMLVideoElement | null;
    if (!media) return;

    let cancelled = false;
    let raf = 0;
    let slotHeld = false;
    let dissolving = false;
    const palette = readPalette(root);

    const sizeCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return null;
      const rect = root.getBoundingClientRect();
      const cssW = Math.max(1, rect.width);
      const cssH = Math.max(1, rect.height || cssW);
      const cell = cellSizePx(cssW, cssH);
      const dpr = Math.min(MAX_DPR, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
      const cols = Math.max(1, Math.ceil(cssW / cell));
      const rows = Math.max(1, Math.ceil(cssH / cell));
      canvas.width = Math.round(cols * cell * dpr);
      canvas.height = Math.round(rows * cell * dpr);
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return { canvas, ctx, cols, rows, cell };
    };

    const finish = () => {
      if (cancelled) return;
      dissolving = false;
      setPhase('ready');
      if (slotHeld) {
        releaseDissolveSlot();
        slotHeld = false;
      }
    };

    const runDissolve = async () => {
      if (cancelled || dissolving) return;
      dissolving = true;
      cancelAnimationFrame(raf);
      if (reduced) {
        finish();
        return;
      }
      await acquireDissolveSlot();
      if (cancelled) {
        releaseDissolveSlot();
        dissolving = false;
        return;
      }
      slotHeld = true;
      setPhase('dissolving');
      const sized = sizeCanvas();
      if (!sized?.ctx) {
        finish();
        return;
      }
      const { ctx, cols, rows, cell } = sized;
      const sample = sampleSource(media, cols, rows);
      const start = performance.now();
      const tick = (now: number) => {
        if (cancelled) return;
        const t = easeOutCubic((now - start) / DISSOLVE_MS);
        paintDissolve(ctx, sample, cols, rows, cell, variant, seedHash, t, palette);
        if (t < 1) raf = requestAnimationFrame(tick);
        else finish();
      };
      raf = requestAnimationFrame(tick);
    };

    const onReady = () => {
      if (cancelled || !mediaReady(media)) return;
      void runDissolve();
    };

    if (reduced) {
      if (mediaReady(media)) finish();
      else {
        media.addEventListener('load', onReady);
        media.addEventListener('loadeddata', onReady);
      }
      return () => {
        cancelled = true;
        media.removeEventListener('load', onReady);
        media.removeEventListener('loadeddata', onReady);
      };
    }

    const waitStart = performance.now();
    const waitTick = (now: number) => {
      if (cancelled || dissolving) return;
      if (mediaReady(media)) {
        void runDissolve();
        return;
      }
      const sized = sizeCanvas();
      if (sized?.ctx) {
        paintWaiting(sized.ctx, sized.cols, sized.rows, sized.cell, palette, seedHash, now - waitStart);
      }
      raf = requestAnimationFrame(waitTick);
    };
    raf = requestAnimationFrame(waitTick);

    media.addEventListener('load', onReady);
    media.addEventListener('loadeddata', onReady);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      media.removeEventListener('load', onReady);
      media.removeEventListener('loadeddata', onReady);
      if (slotHeld) releaseDissolveSlot();
    };
  }, [off, seed, seedHash, variant, reduced]);

  const child = Children.only(children);
  if (!isValidElement(child)) return null;

  // Same CORS mode everywhere, so the hero reuses the card's cached response.
  const mediaChild = cloneElement(child as ReactElement<{ crossOrigin?: string }>, { crossOrigin: 'anonymous' });
  if (off) return mediaChild;
  const cls = ['media-load-reveal', className, reduced ? 'is-waiting-static' : '', `is-${phase}`].filter(Boolean).join(' ');

  return (
    <div ref={rootRef} className={cls} data-variant={variant}>
      {mediaChild}
      {reduced ? null : <canvas ref={canvasRef} className="media-load-reveal__canvas" aria-hidden="true" />}
    </div>
  );
}
