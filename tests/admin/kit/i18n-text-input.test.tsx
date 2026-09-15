import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { adminText } from '../../../src/admin/admin-text';
import { I18nTextInput } from '../../../src/admin/kit/i18n-text-input';

describe('I18nTextInput', () => {
  it('shows VI missing marker when Vietnamese is empty', () => {
    const html = renderToString(
      <I18nTextInput value={{ en: 'Hello' }} onChange={() => {}} />,
    );
    expect(html).toContain(adminText.kit.viMissing);
  });

  it('hides VI missing when Vietnamese is set', () => {
    const html = renderToString(
      <I18nTextInput value={{ en: 'Hello', vi: 'Xin chào' }} onChange={() => {}} />,
    );
    expect(html).not.toContain(adminText.kit.viMissing);
  });
});