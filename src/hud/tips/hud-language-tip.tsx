import { useEffect, useState } from 'react';

import type { Locale } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { HudControlTip } from './hud-control-tip';
import {
  browserLocaleMismatch,
  LANGUAGE_TIP_IDLE_MS,
  readLanguageTipShowCount,
  recordLanguageTipShown,
  shouldRunLanguageTipIdleTimer,
} from './language-tip-policy';
import { usePrefersReducedMotion } from './use-prefers-reduced-motion';

export type HudLanguageTipProps = {
  store: EngineStore;
  locale: Locale;
  menuOpen: boolean;
  browserLanguage: string;
  controlUsed: boolean;
};

export function HudLanguageTip({
  store,
  locale,
  menuOpen,
  browserLanguage,
  controlUsed,
}: HudLanguageTipProps) {
  const phase = useSnapshot(store, (s) => s.phase);
  const reducedMotion = usePrefersReducedMotion();
  const mismatch = browserLocaleMismatch(locale, browserLanguage);
  const [visible, setVisible] = useState(false);
  const [showCount, setShowCount] = useState(() =>
    typeof sessionStorage !== 'undefined'
      ? readLanguageTipShowCount(sessionStorage)
      : 0,
  );

  useEffect(() => {
    if (
      !shouldRunLanguageTipIdleTimer(
        mismatch,
        phase,
        menuOpen,
        controlUsed,
        showCount,
        visible,
      )
    ) {
      return;
    }
    const id = window.setTimeout(() => {
      if (typeof sessionStorage !== 'undefined') {
        setShowCount(recordLanguageTipShown(sessionStorage));
      }
      setVisible(true);
    }, LANGUAGE_TIP_IDLE_MS);
    return () => window.clearTimeout(id);
  }, [mismatch, phase, menuOpen, controlUsed, showCount, visible]);

  if (!visible || controlUsed || !mismatch) return null;

  return (
    <HudControlTip
      locale={locale}
      messageKey="tips.languageSwitch"
      reducedMotion={reducedMotion}
      className="top-[calc(100%+0.5rem)] right-0 w-max"
    />
  );
}