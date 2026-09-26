import { useEffect, useState } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import {
  gateTipGestureActive,
  GATE_TIP_IDLE_MS,
  readGateTipShowCount,
  recordGateTipShown,
  shouldRunGateTipIdleTimer,
} from './gate-tip-policy';

export type HudGateTipProps = {
  store: EngineStore;
  locale: Locale;
  opening: boolean;
};

export function HudGateTip({ store, locale, opening }: HudGateTipProps) {
  const gate = useSnapshot(store, (s) => s.gate);
  const [visible, setVisible] = useState(false);
  const [showCount, setShowCount] = useState(() =>
    typeof sessionStorage !== 'undefined'
      ? readGateTipShowCount(sessionStorage)
      : 0,
  );

  const gateShown = gate?.shown ?? false;
  const holding = gate?.holding ?? false;
  const strokeDrawing = gate?.strokeDrawing ?? false;

  const gestureActive = gateTipGestureActive(holding, strokeDrawing);

  useEffect(() => {
    if (
      !shouldRunGateTipIdleTimer(
        opening,
        gateShown,
        holding,
        strokeDrawing,
        showCount,
        visible,
      )
    ) {
      return;
    }
    const id = window.setTimeout(() => {
      if (typeof sessionStorage !== 'undefined') {
        setShowCount(recordGateTipShown(sessionStorage));
      }
      setVisible(true);
    }, GATE_TIP_IDLE_MS);
    return () => window.clearTimeout(id);
  }, [opening, gateShown, holding, strokeDrawing, showCount, visible]);

  if (!visible || gestureActive) return null;

  return (
    <p
      className="pointer-events-none absolute top-[calc(100%+3.5rem)] left-1/2 w-max max-w-[min(16rem,80vw)] -translate-x-1/2 text-center rounded-[var(--radius-md)] bg-[var(--color-accent-soft)] px-4 py-3 text-[length:var(--text-body-sm)] leading-[1.35] font-semibold text-[var(--color-ink)]"
      role="status"
      aria-live="polite"
    >
      {t(locale, 'hud.tip.gateIdle')}
    </p>
  );
}