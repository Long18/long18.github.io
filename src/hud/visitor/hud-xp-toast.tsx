import { useEffect, useRef, useState } from 'react';
import type { Locale } from '../../i18n';
import { formatXpToast } from './xp-toast-text';
import {
  scheduleXpToastHide,
  XP_TOAST_VISIBLE_MS,
  xpToastMotionClass,
} from './xp-toast-policy';
import { useVisitorState } from './visitor-state';

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReduced(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return reduced;
}

export type HudXpToastProps = {
  locale: Locale;
};

export function HudXpToast({ locale }: HudXpToastProps) {
  const detail = useVisitorState();
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastAwardKey = useRef('');

  useEffect(() => {
    const amount = detail?.awarded;
    if (amount === undefined) {
      return;
    }
    const key = `${amount}:${detail?.xp ?? ''}:${detail?.level ?? ''}`;
    if (key === lastAwardKey.current) {
      return;
    }
    lastAwardKey.current = key;
    setMessage(formatXpToast(locale, amount));
    setVisible(true);
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }
    scheduleXpToastHide(
      () => {
        setVisible(false);
        hideTimer.current = null;
      },
      XP_TOAST_VISIBLE_MS,
      (id) => {
        clearTimeout(id);
        hideTimer.current = null;
      },
      (id) => {
        hideTimer.current = id;
      },
    );
    return () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
    };
  }, [detail, locale]);

  if (!visible || !message) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      data-show="true"
      className={`pointer-events-none fixed top-[calc(var(--hud-inset-y,1.25rem)+var(--hud-control)+0.5rem)] right-[var(--hud-inset-x,1.25rem)] z-[calc(var(--z-overlay,50)+6)] max-w-[min(24rem,calc(100vw-2rem))] rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-extrabold text-[var(--color-on-accent)] shadow-[var(--hud-shadow)] opacity-100 ${xpToastMotionClass(reducedMotion)} ${reducedMotion ? '' : 'translate-y-0'}`}
    >
      {message}
    </div>
  );
}