import { useEffect } from 'react';

import { HudDock } from './hud-dock';
import { HudGate } from './hud-gate';
import { HudHint } from './hud-hint';
import { HudKeys } from './hud-keys';
import { HudLanguage } from './hud-language';
import { HudLoader } from './hud-loader';
import { HudRuler } from './hud-ruler';
import { HudSound } from './hud-sound';
import { HudTimeline } from './hud-timeline';
import { HudXp } from './hud-xp';
import { ZeroGate } from './zero-gate';
import { mountZeroCursorClient } from './zero-cursor-client';
import { hudDataState } from './hud-view';
import { translate } from '../i18n/messages';
import { useExperienceStore } from '../store/experience-store';

export function HudRoot() {
  const phase = useExperienceStore((state) => state.snapshot.phase);
  const hint = useExperienceStore((state) => state.snapshot.hint);
  const gateShown = useExperienceStore((state) => state.snapshot.gate?.shown ?? false);
  const locale = useExperienceStore((state) => state.locale);
  const menuOpen = useExperienceStore((state) => state.menuOpen);
  const closeMenu = useExperienceStore((state) => state.closeMenu);
  const state = hudDataState(phase, menuOpen);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeMenu();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeMenu]);

  // Mount custom cursor in body portal so it's above all other content (including consent banner)
  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return;
    const unmount = mountZeroCursorClient();
    return unmount;
  }, []);

  return (
    <div className="layer layer--hud">
      <div
        className="hud"
        data-state={state}
        data-gate={gateShown ? 'shown' : undefined}
        data-hint={hint ? 'idle' : 'hidden'}
        role="region"
        aria-label={translate(locale, 'hud.region.aria')}
      >
        <HudSound locale={locale} />
        <HudRuler locale={locale} />
        <div className="hud__top-right">
          <HudLanguage locale={locale} />
          <HudTimeline locale={locale} />
        </div>
        <HudGate locale={locale} />
        <HudHint locale={locale} />
        <HudDock locale={locale} />
        <HudXp locale={locale} />
        <ZeroGate locale={locale} />
        <HudLoader locale={locale} />
        <HudKeys locale={locale} state={state} gateShown={gateShown} />
      </div>
    </div>
  );
}
