import { useState } from 'react';

import { HudLanguage } from '../dock/hud-language';
import type { Locale } from '../../i18n';
import type { EngineStore } from '../../store/engine-store';
import { HudLanguageTip } from './hud-language-tip';
import { readLanguageTipUsed, recordLanguageTipUsed } from './language-tip-policy';

export type HudLanguageWithTipProps = {
  store: EngineStore;
  locale: Locale;
  menuOpen: boolean;
  browserLanguage: string;
  onLocaleChange: (locale: Locale) => void;
};

export function HudLanguageWithTip({
  store,
  locale,
  menuOpen,
  browserLanguage,
  onLocaleChange,
}: HudLanguageWithTipProps) {
  const [languageTipUsed, setLanguageTipUsed] = useState(() =>
    typeof sessionStorage !== 'undefined'
      ? readLanguageTipUsed(sessionStorage)
      : false,
  );

  const onChange = (next: Locale) => {
    if (!languageTipUsed && typeof sessionStorage !== 'undefined') {
      recordLanguageTipUsed(sessionStorage);
      setLanguageTipUsed(true);
    }
    onLocaleChange(next);
  };

  return (
    <div className="relative">
      <HudLanguage locale={locale} onChange={onChange} />
      <HudLanguageTip
        store={store}
        locale={locale}
        menuOpen={menuOpen}
        browserLanguage={browserLanguage}
        controlUsed={languageTipUsed}
      />
    </div>
  );
}