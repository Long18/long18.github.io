import { describe, expect, it } from 'vitest';

import { hintVisible, resolveHintI18nKey } from '../../../src/hud/gate/hint-key';

describe('hint-key webgl context', () => {
  it('shows the restoring key while the webgl context is lost', () => {
    expect(resolveHintI18nKey('running', 'scroll', false, true)).toBe(
      'hud.hint.restoring',
    );
    expect(hintVisible('running', 'scroll', false, true)).toBe(true);
  });
});

describe('hint-key explore', () => {
  it('uses pick project on the explore stage', () => {
    expect(
      resolveHintI18nKey('running', 'scroll', false, false, 'explore'),
    ).toBe('hud.hint.pickProject');
  });
});