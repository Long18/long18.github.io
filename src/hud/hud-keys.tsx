import { useEffect, useState } from 'react';

import type { Locale } from '../i18n/messages';
import { translate } from '../i18n/messages';
import type { HudDataState } from './hud-view';

type HudKeysProps = { locale: Locale; state: HudDataState; gateShown: boolean };

export function HudKeys({ locale, state, gateShown }: HudKeysProps) {
  const [fine, setFine] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(pointer: fine)');
    const apply = () => setFine(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  if (!fine || state === 'loading' || state === 'menu') return null;
  const key = state === 'gate' ? 'hud.keys.hold' : gateShown ? 'hud.keys.holdMenu' : 'hud.keys.scrollMenu';

  return <p className="hud-keys ink-label">{translate(locale, key)}</p>;
}
