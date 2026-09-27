import { t, type Locale } from '../../i18n';
import { attachSubjectKeyboard } from './subject-keyboard';
import type { SubjectTouch } from './subject-touch';

function normalised(target: HTMLElement, event: PointerEvent): [number, number] {
  const rect = target.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return [0, 0];
  return [
    ((event.clientX - rect.left) / rect.width) * 2 - 1,
    -(((event.clientY - rect.top) / rect.height) * 2 - 1),
  ];
}

function resolveAttachLocale(locale?: Locale): Locale {
  if (locale) return locale;
  if (typeof document !== 'undefined' && document.documentElement.lang === 'vi') return 'vi';
  return 'en';
}

export type AttachSubjectTouchOptions = {
  locale?: Locale;
};

type FocusClaim = { count: number; prevTab: number; prevLabel: string | null };
// Overlapping attaches (React StrictMode runs the effect twice) must not restore attributes under a live one.
const focusClaims = new WeakMap<HTMLElement, FocusClaim>();

type TouchActionClaim = { count: number; prev: string };
const touchActionClaims = new WeakMap<HTMLElement, TouchActionClaim>();

function claimFocus(target: HTMLElement, label: string): void {
  const claim = focusClaims.get(target);
  if (claim) claim.count += 1;
  else focusClaims.set(target, { count: 1, prevTab: target.tabIndex, prevLabel: target.getAttribute('aria-label') });
  target.tabIndex = 0;
  target.setAttribute('aria-label', label);
}

function releaseFocus(target: HTMLElement): void {
  const claim = focusClaims.get(target);
  if (!claim || --claim.count > 0) return;
  focusClaims.delete(target);
  target.tabIndex = claim.prevTab;
  if (claim.prevLabel === null) target.removeAttribute('aria-label');
  else target.setAttribute('aria-label', claim.prevLabel);
}

function claimTouchAction(target: HTMLElement): void {
  const claim = touchActionClaims.get(target);
  if (claim) claim.count += 1;
  else {
    touchActionClaims.set(target, {
      count: 1,
      prev: target.style.touchAction,
    });
  }
  target.style.touchAction = 'none';
}

function releaseTouchAction(target: HTMLElement): void {
  const claim = touchActionClaims.get(target);
  if (!claim || --claim.count > 0) return;
  touchActionClaims.delete(target);
  target.style.touchAction = claim.prev;
}

/** Routes canvas pointer events to subject touch; returns a detach function. */
export function attachSubjectTouch(
  target: HTMLElement,
  touch: SubjectTouch,
  opts?: AttachSubjectTouchOptions,
): () => void {
  const locale = resolveAttachLocale(opts?.locale);
  claimFocus(target, t(locale, 'scene.touch.label'));
  claimTouchAction(target);

  const onFocus = (): void => {
    target.style.outline = '2px solid var(--color-focus)';
    target.style.outlineOffset = '2px';
  };
  const onBlur = (): void => {
    target.style.outline = '';
    target.style.outlineOffset = '';
  };
  target.addEventListener('focus', onFocus);
  target.addEventListener('blur', onBlur);

  const detachKeyboard = attachSubjectKeyboard(target, touch);

  const down = (e: PointerEvent): void => touch.pointerDown(...normalised(target, e));
  const move = (e: PointerEvent): void => touch.pointerMove(...normalised(target, e));
  const up = (): void => touch.pointerUp();
  const cancel = (): void => touch.pointerUp();
  target.addEventListener('pointerdown', down);
  target.addEventListener('pointermove', move);
  target.addEventListener('pointercancel', cancel);
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
  return () => {
    detachKeyboard();
    target.removeEventListener('focus', onFocus);
    target.removeEventListener('blur', onBlur);
    target.removeEventListener('pointerdown', down);
    target.removeEventListener('pointermove', move);
    target.removeEventListener('pointercancel', cancel);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
    releaseFocus(target);
    releaseTouchAction(target);
    target.style.outline = '';
    target.style.outlineOffset = '';
  };
}