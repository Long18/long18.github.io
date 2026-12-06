import { gsap } from 'gsap';
import { prefersReducedMotion } from './reduced';

export interface GlitchBandsOptions {
  /** Number of horizontal bands to split the element into. */
  bands?: number;
  /** Maximum horizontal shift in pixels. */
  shiftPx?: number;
  /** Duration of each glitch flash. */
  flashDuration?: number;
  /** Minimum time between glitches. */
  minInterval?: number;
  /** Maximum time between glitches. */
  maxInterval?: number;
  /** Base z-index for band overlays. */
  zIndex?: number;
}

/**
 * Applies a glitch band effect to `el` during recede.
 * Returns a cleanup that kills all tweens and removes the band overlays.
 *
 * The effect creates horizontal band overlays on top of the element
 * and shifts them randomly at irregular intervals while `progress` > 0.
 * `progress` should be the recede value (0..1) from the handover motion.
 *
 * The original element content is preserved; band overlays are added as
 * absolutely positioned children that visually replace the content during glitch.
 */
export function glitchBands(el: HTMLElement, getProgress: () => number, options: GlitchBandsOptions = {}): () => void {
  if (prefersReducedMotion()) return () => {};

  const {
    bands = 6,
    shiftPx = 8,
    flashDuration = 0.06,
    minInterval = 0.08,
    maxInterval = 0.25,
    zIndex = 1,
  } = options;

  // Ensure the element is a positioning context
  const originalPosition = el.style.position;
  if (getComputedStyle(el).position === 'static') {
    el.style.position = 'relative';
  }
  el.style.overflow = 'hidden';

  // Get the text content to clone into bands
  const text = el.textContent ?? '';
  const computedStyle = getComputedStyle(el);
  const fontStyles = [
    'fontFamily', 'fontSize', 'fontWeight', 'lineHeight',
    'letterSpacing', 'color', 'textAlign', 'whiteSpace',
    'textTransform', 'fontStyle', 'fontVariant',
  ] as const;

  // Create band overlay elements
  const bandElements: HTMLElement[] = [];
  const bandHeight = 100 / bands;

  for (let i = 0; i < bands; i++) {
    const band = document.createElement('div');
    band.className = 'glitch-band';
    band.setAttribute('aria-hidden', 'true');
    band.style.cssText = `
      position: absolute;
      top: ${i * bandHeight}%;
      height: ${bandHeight}%;
      width: 100%;
      left: 0;
      overflow: hidden;
      pointer-events: none;
      z-index: ${zIndex};
      clip-path: inset(${i * bandHeight}% ${0}% ${(bands - i - 1) * bandHeight}% ${0}%);
    `;
    band.textContent = text;
    // Copy font styles
    for (const prop of fontStyles) {
      (band.style as CSSStyleDeclaration)[prop] = computedStyle[prop];
    }
    band.style.transform = 'translateX(0)';
    band.style.willChange = 'transform';
    el.appendChild(band);
    bandElements.push(band);
  }

  let rafId: number | null = null;
  let lastGlitch = 0;
  let nextInterval = minInterval + Math.random() * (maxInterval - minInterval);
  const activeTweens: gsap.core.Tween[] = [];

  function scheduleGlitch(progress: number) {
    if (progress <= 0) return;

    const now = performance.now() / 1000;
    if (now - lastGlitch >= nextInterval) {
      lastGlitch = now;
      nextInterval = minInterval + Math.random() * (maxInterval - minInterval);

      // Pick random bands to glitch (1-3 bands at a time)
      const numBandsToGlitch = 1 + Math.floor(Math.random() * 3);
      const shuffled = [...bandElements].sort(() => Math.random() - 0.5);
      const selected = shuffled.slice(0, numBandsToGlitch);

      for (const band of selected) {
        const direction = Math.random() > 0.5 ? 1 : -1;
        const shift = (shiftPx * 0.5 + Math.random() * shiftPx * 0.5) * direction;
        const tween = gsap.to(band, {
          x: shift,
          duration: flashDuration,
          ease: 'none',
          yoyo: true,
          repeat: 1,
          onComplete: () => gsap.set(band, { x: 0, clearProps: 'x' }),
        });
        activeTweens.push(tween);
      }

      // Clean up completed tweens periodically
      if (activeTweens.length > 20) {
        for (let i = activeTweens.length - 1; i >= 0; i--) {
          if (!activeTweens[i].isActive()) {
            activeTweens.splice(i, 1);
          }
        }
      }
    }
  }

  function tick() {
    const progress = getProgress();
    if (progress > 0) {
      scheduleGlitch(progress);
    }
    rafId = requestAnimationFrame(tick);
  }

  rafId = requestAnimationFrame(tick);

  return () => {
    if (rafId !== null) cancelAnimationFrame(rafId);
    for (const tween of activeTweens) tween.kill();
    for (const band of bandElements) band.remove();
    if (originalPosition) {
      el.style.position = originalPosition;
    } else {
      el.style.removeProperty('position');
    }
    el.style.removeProperty('overflow');
  };
}