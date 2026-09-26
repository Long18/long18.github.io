import { describe, expect, it } from 'vitest';

import { shouldCloseMenuOnEscape } from '../../../src/hud/dock/menu-keyboard-helpers';

describe('menu keyboard helpers', () => {
  it('closes an open menu on Escape only', () => {
    expect(shouldCloseMenuOnEscape('Escape', true)).toBe(true);
    expect(shouldCloseMenuOnEscape('Escape', false)).toBe(false);
    expect(shouldCloseMenuOnEscape('Enter', true)).toBe(false);
  });
});