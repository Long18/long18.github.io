import { useEffect, useState } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import {
  isWebglContextLost,
  WEBGL_CONTEXT_EVENT,
} from '../../engine/render/context-recovery';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { hintVisible, resolveHintI18nKey } from './hint-key';

function useWebglContextLost(): boolean {
  const [lost, setLost] = useState(() =>
    typeof document !== 'undefined' ? isWebglContextLost() : false,
  );

  useEffect(() => {
    const sync = () => setLost(isWebglContextLost());
    document.documentElement.addEventListener(WEBGL_CONTEXT_EVENT, sync);
    return () => {
      document.documentElement.removeEventListener(WEBGL_CONTEXT_EVENT, sync);
    };
  }, []);

  return lost;
}

export type HudHintProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudHint({ store, locale }: HudHintProps) {
  const webglContextLost = useWebglContextLost();
  const phase = useSnapshot(store, (s) => s.phase);
  const hint = useSnapshot(store, (s) => s.hint);
  const gateShown = useSnapshot(store, (s) => s.gate?.shown ?? false);
  const stageId = useSnapshot(store, (s) => s.stageId);

  if (!hintVisible(phase, hint, gateShown, webglContextLost, stageId)) return null;

  const key = resolveHintI18nKey(
    phase,
    hint,
    gateShown,
    webglContextLost,
    stageId,
  )!;
  const text = t(locale, key);

  return (
    <span
      className="hud-hint pointer-events-none absolute bottom-[6.5rem] left-1/2 inline-flex h-10 -translate-x-1/2 items-center gap-3 rounded-[var(--radius-pill)] border border-[var(--hud-border)] bg-[var(--hud-surface)] px-6 text-[length:var(--text-body-sm)] text-[var(--hud-fg)] backdrop-blur-[var(--hud-blur)] max-md:bottom-[7.5rem]"
      role="status"
      aria-live="polite"
    >
      <span className="hud-hint__dot shrink-0 rounded-full" aria-hidden="true" />
      {text}
    </span>
  );
}