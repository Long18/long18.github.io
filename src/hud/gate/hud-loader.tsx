import { useEffect } from 'react';

import type { Locale } from '../../i18n';
import { t } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { useSnapshot } from '../../store/use-snapshot';
import { formatLoaderCount } from './loader-count';

export type HudLoaderProps = {
  store: EngineStore;
  locale: Locale;
};

export function HudLoader({ store, locale }: HudLoaderProps) {
  const phase = useSnapshot(store, (s) => s.phase);
  const loadProgress = useSnapshot(store, (s) => s.loadProgress);

  useEffect(() => {
    const counter = document.getElementById('fp-backdrop__counter');
    if (counter) {
      counter.style.visibility = 'hidden';
    }
  }, []);

  if (phase !== 'loading') return null;

  const count = formatLoaderCount(loadProgress);
  const unit = t(locale, 'hud.loader.unit');
  const aria = t(locale, 'hud.loader.aria');

  return (
    <div
      className="pointer-events-none absolute bottom-[var(--hud-inset-y)] left-[var(--hud-inset-x)] flex flex-col leading-none text-[var(--hud-fg)]"
      role="progressbar"
      aria-label={aria}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.floor(loadProgress)}
    >
      <span className="text-[length:var(--text-counter-narrow)] font-[family-name:var(--font-display)] tabular-nums min-[48rem]:text-[length:var(--text-counter)]">
        {count}
      </span>
      <span className="text-[length:var(--text-label)] tracking-[var(--tracking-label)] uppercase text-[var(--hud-fg-muted)]">
        {unit}
      </span>
    </div>
  );
}