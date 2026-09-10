import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { hintVisible, resolveHintI18nKey } from './hint-key';

export type HudHintProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudHint({ store, locale }: HudHintProps) {
  const phase = useSnapshot(store, (s) => s.phase);
  const hint = useSnapshot(store, (s) => s.hint);
  const gateShown = useSnapshot(store, (s) => s.gate?.shown ?? false);

  if (!hintVisible(phase, hint, gateShown)) return null;

  const key = resolveHintI18nKey(phase, hint, gateShown)!;
  const text = t(locale, key);

  return (
    <span
      className="pointer-events-none absolute bottom-26 left-1/2 inline-flex h-10 -translate-x-1/2 items-center gap-3 rounded-[var(--radius-pill)] border border-[var(--hud-border)] bg-[var(--hud-surface)] px-4 text-[length:var(--text-body-sm)] text-[var(--hud-fg)] backdrop-blur-[var(--hud-blur)]"
      role="status"
      aria-live="polite"
    >
      <span
        className="size-2 shrink-0 rounded-full bg-[var(--hud-fg)]"
        aria-hidden="true"
      />
      {text}
    </span>
  );
}