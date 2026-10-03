import { describe, expect, it } from 'vitest';

import { keysLineVisible, resolveKeysI18nKey } from '../../../src/hud/gate/keys-key';

describe('keys-key', () => {
  it('maps scroll, hold, and menu states', () => {
    expect(resolveKeysI18nKey('gate', false, false)).toBe('hud.keys.hold');
    expect(resolveKeysI18nKey('running', true, false)).toBe('hud.keys.holdMenu');
    expect(resolveKeysI18nKey('running', false, false)).toBe(
      'hud.keys.scrollMenu',
    );
    expect(resolveKeysI18nKey('running', false, true)).toBe(
      'hud.keys.scrollHoldMenu',
    );
  });

  it('hides on loading and without a fine pointer', () => {
    expect(resolveKeysI18nKey('loading', false, false)).toBeNull();
    expect(keysLineVisible(false, 'running', false)).toBe(false);
    expect(keysLineVisible(true, 'loading', false)).toBe(false);
  });

  it('shows on gate, running, and menu with a fine pointer', () => {
    expect(keysLineVisible(true, 'gate', false)).toBe(true);
    expect(keysLineVisible(true, 'running', false)).toBe(true);
    expect(keysLineVisible(true, 'loading', true)).toBe(true);
  });
});