import { useEffect, useState } from 'react';

import type { Locale } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { HudControlTip } from '../tips/hud-control-tip';
import { usePrefersReducedMotion } from '../tips/use-prefers-reduced-motion';
import {
  readRulerTipShowCount,
  recordRulerTipShown,
  RULER_TIP_IDLE_MS,
  shouldHideRulerTipOnJump,
  shouldRunRulerTipIdleTimer,
} from './ruler-tip-policy';

export type HudRulerTipProps = {
  store: EngineStore;
  locale: Locale;
  menuOpen: boolean;
  controlUsed: boolean;
};

export function HudRulerTip({
  store,
  locale,
  menuOpen,
  controlUsed,
}: HudRulerTipProps) {
  const phase = useSnapshot(store, (s) => s.phase);
  const reducedMotion = usePrefersReducedMotion();
  const [visible, setVisible] = useState(false);
  const [showCount, setShowCount] = useState(() =>
    typeof sessionStorage !== 'undefined'
      ? readRulerTipShowCount(sessionStorage)
      : 0,
  );

  useEffect(() => {
    if (
      !shouldRunRulerTipIdleTimer(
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
        setShowCount(recordRulerTipShown(sessionStorage));
      }
      setVisible(true);
    }, RULER_TIP_IDLE_MS);
    return () => window.clearTimeout(id);
  }, [phase, menuOpen, controlUsed, showCount, visible]);

  if (
    !visible ||
    controlUsed ||
    shouldHideRulerTipOnJump(phase, visible)
  ) {
    return null;
  }

  return (
    <HudControlTip
      locale={locale}
      messageKey="tips.rulerJump"
      reducedMotion={reducedMotion}
      className="top-1/2 left-[calc(100%+var(--space-6))] w-max -translate-y-1/2"
    />
  );
}