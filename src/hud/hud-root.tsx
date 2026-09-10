import { useEffect, useState } from 'react';
import type { EnginePhase } from '../engine/core/engine/engine';
import type { Locale } from '../i18n';
import type { EngineStore } from '../store/engine-store';
import { useSnapshot } from '../store/use-snapshot';
import { HudDock } from './dock/hud-dock';
import { HudLanguage } from './dock/hud-language';
import { HudSound } from './dock/hud-sound';
import { HudGate } from './gate/hud-gate';
import { HudHint } from './gate/hud-hint';
import { HudLoader } from './gate/hud-loader';
import { HudRuler } from './ruler/hud-ruler';
import { HudTimeline } from './ruler/hud-timeline';

function hudState(phase: EnginePhase): 'loading' | 'gate' | 'running' {
  if (phase === 'loading') return 'loading';
  if (phase === 'gate') return 'gate';
  return 'running';
}

// shortcut: browser language only, not remembered; upgrade with the i18n URL routing bead.
function initialLocale(): Locale {
  return typeof navigator !== 'undefined' && navigator.language.startsWith('vi') ? 'vi' : 'en';
}

export type HudRootProps = {
  store: EngineStore;
};

export function HudRoot({ store }: HudRootProps) {
  const phase = useSnapshot(store, (snapshot) => snapshot.phase);
  const gateShown = useSnapshot(store, (snapshot) => snapshot.gate?.shown ?? false);
  const tone = useSnapshot(store, (snapshot) => snapshot.sceneTone);
  const [locale, setLocale] = useState<Locale>(initialLocale);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <div
      className="hud pointer-events-none fixed inset-0"
      data-state={hudState(phase)}
      data-gate={gateShown ? 'shown' : 'hidden'}
      data-tone={tone}
    >
      <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-4 md:inset-x-5 md:top-5">
        <div className="pointer-events-auto">
          <HudSound store={store} locale={locale} />
        </div>
        <div className="hidden md:block">
          <HudRuler store={store} locale={locale} />
        </div>
        <div className="flex-1 md:hidden">
          <HudTimeline store={store} locale={locale} />
        </div>
        <div className="pointer-events-auto">
          <HudLanguage locale={locale} onChange={setLocale} />
        </div>
      </div>
      <HudGate store={store} locale={locale} />
      <div className="absolute inset-x-4 bottom-[120px] flex justify-center md:bottom-[100px]">
        <HudHint store={store} locale={locale} />
      </div>
      <div className="absolute bottom-4 left-4 md:bottom-5 md:left-5">
        <HudLoader store={store} locale={locale} />
      </div>
      <div className="pointer-events-auto absolute inset-x-4 bottom-4 flex justify-center md:bottom-5">
        <HudDock store={store} locale={locale} />
      </div>
    </div>
  );
}
