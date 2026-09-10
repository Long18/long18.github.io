import { describe, expect, it } from 'vitest';

import {
  languageAriaKey,
  menuButtonAriaExpanded,
  nextLocale,
} from '../../../src/hud/dock/dock-helpers';

describe('dock helpers', () => {
  it('picks language switch aria keys from locale', () => {
    expect(languageAriaKey('en')).toBe('hud.language.ariaEn');
    expect(languageAriaKey('vi')).toBe('hud.language.ariaVi');
  });

  it('toggles locale', () => {
    expect(nextLocale('en')).toBe('vi');
    expect(nextLocale('vi')).toBe('en');
  });

  it('stringifies menu expanded state for aria', () => {
    expect(menuButtonAriaExpanded(false)).toBe('false');
    expect(menuButtonAriaExpanded(true)).toBe('true');
  });
});