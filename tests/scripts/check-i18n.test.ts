/* eslint-disable @typescript-eslint/ban-ts-comment -- import Node parity helpers */
// @ts-nocheck
import { describe, expect, it } from 'vitest';

import {
  auditContentI18n,
  compareHudCatalogs,
  isI18nField,
  walkI18nFields,
} from '../../scripts/lib/i18n-parity.mjs';

describe('isI18nField', () => {
  it('accepts en/vi text objects', () => {
    expect(isI18nField({ en: 'Hello', vi: 'Xin chào' })).toBe(true);
    expect(isI18nField({ en: 'Only English' })).toBe(true);
  });

  it('rejects objects with extra keys', () => {
    expect(isI18nField({ en: 'x', label: 'y' })).toBe(false);
  });
});

describe('compareHudCatalogs', () => {
  it('fails vi-only keys and empty English strings', () => {
    const result = compareHudCatalogs(
      { 'hud.a': 'A', 'hud.empty': '  ' },
      { 'hud.a': 'a', 'hud.extra': 'extra' },
    );
    expect(result.errors).toEqual([
      'vi-only HUD key: hud.extra',
      'empty English HUD string: hud.empty',
    ]);
  });

  it('warns on en-only keys', () => {
    const result = compareHudCatalogs(
      { 'hud.a': 'A', 'hud.b': 'B' },
      { 'hud.a': 'a' },
    );
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual(['en-only HUD key (English fallback): hud.b']);
  });
});

describe('auditContentI18n', () => {
  it('warns when Vietnamese is missing but allows optional empty English', () => {
    const rows = {
      profile: [
        {
          role: { en: 'Engineer' },
          statement: { en: 'Copy', vi: 'Bản' },
        },
      ],
      site_text: [{ key: 'k', value: { en: '' } }],
    };
    const result = auditContentI18n(rows);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual(['missing Vietnamese content: content.profile[0].role']);
    expect(result.fieldCount).toBe(3);
  });
});

describe('walkI18nFields', () => {
  it('visits nested content rows', () => {
    const paths: string[] = [];
    walkI18nFields(
      { project: [{ headline: { en: 'Title', vi: 'Tiêu đề' } }] },
      'root',
      (path) => paths.push(path),
    );
    expect(paths).toEqual(['root.project[0].headline']);
  });
});