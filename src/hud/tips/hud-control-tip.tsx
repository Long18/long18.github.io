import { useEffect } from 'react';

import type { I18nKey, Locale } from '../../i18n';
import { t } from '../../i18n';
import {
  CONTROL_TIP_KEYFRAMES_ID,
  controlTipMotionClass,
} from './control-tip-motion';

export type HudControlTipProps = {
  locale: Locale;
  messageKey: I18nKey;
  className: string;
  reducedMotion: boolean;
};

export function HudControlTip({
  locale,
  messageKey,
  className,
  reducedMotion,
}: HudControlTipProps) {
  useEffect(() => {
    if (reducedMotion || typeof document === 'undefined') return;
    if (document.getElementById(CONTROL_TIP_KEYFRAMES_ID)) return;
    const style = document.createElement('style');
    style.id = CONTROL_TIP_KEYFRAMES_ID;
    style.textContent =
      '@keyframes hud-control-tip-in{from{opacity:0;transform:translateX(-8px)}to{opacity:1;transform:translateX(0)}}';
    document.head.append(style);
  }, [reducedMotion]);

  return (
    <p
      className={`pointer-events-none absolute z-[1] m-0 max-w-[min(16rem,80vw)] rounded-[var(--radius-md)] bg-[var(--color-accent-soft)] px-4 py-3 text-[length:var(--text-body-sm)] font-semibold leading-[1.35] text-[var(--color-ink)] ${controlTipMotionClass(reducedMotion)} ${className}`}
      role="status"
      aria-live="polite"
    >
      {t(locale, messageKey)}
    </p>
  );
}