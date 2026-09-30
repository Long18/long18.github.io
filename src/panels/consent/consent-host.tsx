import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from 'react';

import {
  consentRevision,
  hasStoredConsent,
  saveConsentAll,
  subscribeConsent,
  writeConsent,
  type ConsentChoices,
} from '../../analytics/consent-store';
import type { SceneTone } from '../../engine/core/engine/snapshot';
import type { Locale } from '../../i18n';
import { CONSENT_OPEN_EVENT } from './consent-open';
import { ConsentBanner } from './consent-banner';
import { ConsentCustomize } from './consent-customize';
import { useConsentBannerLift } from './use-consent-banner-lift';
import '../../styles/consent-panel.css';

export type ConsentHostProps = {
  locale: Locale;
  tone: SceneTone;
  liftTargetRef?: RefObject<HTMLElement | null>;
};

export function ConsentHost({ locale, tone, liftTargetRef }: ConsentHostProps) {
  useSyncExternalStore(subscribeConsent, consentRevision, consentRevision);
  const [bannerOpen, setBannerOpen] = useState(() => !hasStoredConsent());
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [customizeKey, setCustomizeKey] = useState(0);
  const bannerRef = useRef<HTMLElement>(null);

  useConsentBannerLift(bannerRef, liftTargetRef, bannerOpen);

  const persist = useCallback((choices: ConsentChoices | 'all' | 'none') => {
    const state =
      choices === 'all'
        ? saveConsentAll(true)
        : choices === 'none'
          ? saveConsentAll(false)
          : writeConsent(choices);
    if (state) {
      setBannerOpen(false);
      setCustomizeOpen(false);
    }
  }, []);

  useEffect(() => {
    const onOpen = () => {
      setCustomizeKey((key) => key + 1);
      setCustomizeOpen(true);
    };
    window.addEventListener(CONSENT_OPEN_EVENT, onOpen);
    return () => window.removeEventListener(CONSENT_OPEN_EVENT, onOpen);
  }, []);

  return (
    <>
      {bannerOpen ? (
        <ConsentBanner
          locale={locale}
          tone={tone}
          hostRef={bannerRef}
          onAcceptAll={() => persist('all')}
          onDecline={() => persist('none')}
          onCustomize={() => {
            setCustomizeKey((key) => key + 1);
            setCustomizeOpen(true);
          }}
        />
      ) : null}
      <ConsentCustomize
        key={customizeKey}
        locale={locale}
        tone={tone}
        open={customizeOpen}
        onClose={() => setCustomizeOpen(false)}
        onConfirm={(choices) => persist(choices)}
        onDecline={() => persist('none')}
      />
    </>
  );
}