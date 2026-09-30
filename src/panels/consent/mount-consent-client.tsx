import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import type { SceneTone } from '../../engine/core/engine/snapshot';
import type { Locale } from '../../i18n';
import { ConsentHost } from './consent-host';

const LAYER_ID = 'consent-layer';

export type MountConsentClientOptions = {
  locale: Locale;
  tone?: SceneTone;
};

/** For plain static pages: mount consent beside prerendered markup (wired from main in u6b.8.2). */
export function mountConsentClient({
  locale,
  tone = 'dark',
}: MountConsentClientOptions): void {
  if (typeof document === 'undefined') {
    return;
  }
  let layer = document.getElementById(LAYER_ID);
  if (!layer) {
    layer = document.createElement('div');
    layer.id = LAYER_ID;
    document.body.append(layer);
  }
  createRoot(layer).render(
    <StrictMode>
      <ConsentHost locale={locale} tone={tone} />
    </StrictMode>,
  );
}