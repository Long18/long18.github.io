import { useEffect, useMemo, useRef, useState } from 'react';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { EnginePhase } from '../engine/core/engine/engine';
import type { Locale } from '../i18n';
import { t } from '../i18n';
import { initialLocale } from '../i18n/initial-locale';
import { readStoredLocale, replaceUrlForLocale } from '../i18n/locale-storage';
import type { EngineStore } from '../store/engine-store';
import { useSnapshot } from '../store/use-snapshot';
import { HudDock } from './dock/hud-dock';
import { HudSound } from './dock/hud-sound';
import { HudGate } from './gate/hud-gate';
import { HudHint } from './gate/hud-hint';
import { keysLineVisible, resolveKeysI18nKey } from './gate/keys-key';
import { HudLoader } from './gate/hud-loader';
import { HudRuler } from './ruler/hud-ruler';
import { HudLanguageWithTip } from './tips/hud-language-with-tip';
import { HudTimeline } from './ruler/hud-timeline';
import { HudPlainOffer } from './a11y/hud-plain-offer';
import { HudStageAnnouncer } from './a11y/hud-stage-announcer';
import { HudStageAlternative } from './a11y/hud-stage-alternative';
import { useNarrowViewport } from '../panels/explore/use-narrow-viewport';
import { ContactDialog } from '../panels/contact/contact-dialog';
import { ConsentHost } from '../panels/consent/consent-host';
import { HudLevelPill } from './visitor/hud-level-pill';
import { HudXpToast } from './visitor/hud-xp-toast';

const FINE_POINTER_QUERY = '(pointer: fine)';

function useFinePointer(): boolean {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(FINE_POINTER_QUERY);
    const sync = () => setFine(media.matches);
    sync();
    media.addEventListener('change', sync);
    return () => media.removeEventListener('change', sync);
  }, []);

  return fine;
}

function hudState(
  phase: EnginePhase,
  menuOpen: boolean,
): 'loading' | 'gate' | 'running' | 'menu' {
  if (menuOpen) return 'menu';
  if (phase === 'loading') return 'loading';
  if (phase === 'gate') return 'gate';
  return 'running';
}

function resolveClientLocale(): Locale {
  if (typeof window === 'undefined') {
    return 'en';
  }
  return initialLocale({
    pathname: window.location.pathname,
    stored: readStoredLocale(),
    browserLanguage:
      typeof navigator !== 'undefined' ? navigator.language : 'en',
  }).locale;
}

export type HudRootProps = {
  store: EngineStore;
};

export function HudRoot({ store }: HudRootProps) {
  const phase = useSnapshot(store, (snapshot) => snapshot.phase);
  const gateShown = useSnapshot(store, (snapshot) => snapshot.gate?.shown ?? false);
  const tone = useSnapshot(store, (snapshot) => snapshot.sceneTone);
  const [locale, setLocale] = useState<Locale>(resolveClientLocale);
  const [menuOpen, setMenuOpen] = useState(false);
  const browserLanguage =
    typeof navigator !== 'undefined' ? navigator.language : 'en';
  const [contactOpen, setContactOpen] = useState(false);
  const narrow = useNarrowViewport();
  const finePointer = useFinePointer();
  const contactTriggerRef = useRef<HTMLButtonElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const snapshot = useMemo(() => loadSnapshot(locale), [locale]);
  const keysKey = resolveKeysI18nKey(phase, gateShown, menuOpen);
  const showKeys = keysKey !== null && keysLineVisible(finePointer, phase, menuOpen);

  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }
    const { redirectPath, locale: resolved } = initialLocale({
      pathname: window.location.pathname,
      stored: readStoredLocale(),
      browserLanguage: navigator.language,
    });
    if (redirectPath !== null) {
      history.replaceState(
        null,
        '',
        `${redirectPath}${window.location.search}`,
      );
    }
    document.documentElement.lang = resolved;
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const onLocaleChange = (next: Locale) => {
    if (typeof window === 'undefined') {
      setLocale(next);
      return;
    }
    replaceUrlForLocale(next, window.location.pathname, window.location.search);
    setLocale(next);
  };

  return (
    <div
      ref={hudRef}
      className="hud pointer-events-none fixed inset-0"
      data-state={hudState(phase, menuOpen)}
      data-gate={gateShown ? 'shown' : 'hidden'}
      data-tone={tone}
    >
      <div className="absolute inset-x-4 top-4 z-[calc(var(--z-content)+1)] flex items-start justify-between gap-4 md:inset-x-5 md:top-5">
        <div className="pointer-events-auto">
          <HudSound store={store} locale={locale} />
        </div>
        <div className="hidden md:block">
          <HudRuler store={store} locale={locale} menuOpen={menuOpen} />
        </div>
        <div className="flex-1 md:hidden">
          <HudTimeline store={store} locale={locale} />
        </div>
        <div className="pointer-events-auto hidden items-center gap-2 md:flex">
          <HudLevelPill locale={locale} />
          <HudLanguageWithTip
            store={store}
            locale={locale}
            menuOpen={menuOpen}
            browserLanguage={browserLanguage}
            onLocaleChange={onLocaleChange}
          />
        </div>
      </div>
      <HudGate store={store} locale={locale} />
      <div className="absolute inset-x-4 bottom-[120px] flex flex-col items-center gap-2 md:bottom-[100px]">
        {showKeys ? (
          <p className="hud-keys pointer-events-none m-0 whitespace-nowrap text-center font-[family-name:var(--font-label)] text-[length:var(--text-caption)] text-[var(--hud-fg-muted)]">
            {t(locale, keysKey)}
          </p>
        ) : null}
        <HudHint store={store} locale={locale} />
      </div>
      <div className="absolute bottom-4 left-4 md:bottom-5 md:left-5">
        <HudLoader store={store} locale={locale} />
      </div>
      <div
        className="pointer-events-auto absolute inset-x-4 bottom-4 flex justify-center md:bottom-5"
        style={
          narrow
            ? {
                bottom:
                  'calc(1rem + var(--consent-dock-lift, 0px))',
              }
            : undefined
        }
      >
        <HudDock
          store={store}
          locale={locale}
          snapshot={snapshot}
          narrow={narrow}
          menuOpen={menuOpen}
          onMenuOpenChange={setMenuOpen}
          onContactOpen={() => setContactOpen(true)}
          onLocaleChange={onLocaleChange}
          contactTriggerRef={contactTriggerRef}
        />
      </div>
      <ContactDialog
        locale={locale}
        snapshot={snapshot}
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        returnFocusRef={contactTriggerRef}
      />
      <HudStageAlternative store={store} locale={locale} />
      <HudStageAnnouncer store={store} locale={locale} />
      <HudPlainOffer locale={locale} />
      <ConsentHost locale={locale} tone={tone} liftTargetRef={hudRef} />
      <HudXpToast locale={locale} />
    </div>
  );
}