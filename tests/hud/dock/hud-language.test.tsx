import { describe, expect, it, vi } from 'vitest';
import { renderToString } from 'react-dom/server';

import { HudLanguage } from '../../../src/hud/dock/hud-language';
import { t } from '../../../src/i18n';

describe('HudLanguage', () => {
  it('renders EN/VI pills and locale-specific aria labels', () => {
    const onChange = vi.fn();
    let html = renderToString(
      <HudLanguage locale="en" onChange={onChange} />,
    );
    expect(html).toContain(t('en', 'hud.language.pill.en'));
    expect(html).toContain(t('en', 'hud.language.pill.vi'));
    expect(html).toContain(`aria-label="${t('en', 'hud.language.ariaEn')}"`);

    html = renderToString(<HudLanguage locale="vi" onChange={onChange} />);
    expect(html).toContain(`aria-label="${t('vi', 'hud.language.ariaVi')}"`);
  });
});