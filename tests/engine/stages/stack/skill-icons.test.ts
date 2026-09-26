import { describe, expect, it } from 'vitest';

import { resolveSkillCoinFace } from '../../../../src/engine/stages/stack/skill-icons';

describe('resolveSkillCoinFace', () => {
  it('uses the content icon slug when mapped', () => {
    const face = resolveSkillCoinFace({
      name: 'TypeScript',
      icon: 'typescript',
      mark: 'TS',
    });
    expect(face.kind).toBe('icon');
    if (face.kind === 'icon') {
      expect(face.path.length).toBeGreaterThan(10);
      expect(face.hex).toMatch(/^[0-9A-Fa-f]{6}$/);
    }
  });

  it('maps a known skill name when slug is missing', () => {
    const face = resolveSkillCoinFace({ name: 'Unity', icon: null, mark: null });
    expect(face.kind).toBe('icon');
  });

  it('falls back to at most three letters for unknown skills', () => {
    const face = resolveSkillCoinFace({ name: 'Mystery Tool', icon: null, mark: null });
    expect(face).toEqual({ kind: 'letters', text: 'MYS' });
  });

  it('prefers mark over name-derived letters', () => {
    const face = resolveSkillCoinFace({ name: 'C#', icon: null, mark: 'C#' });
    expect(face).toEqual({ kind: 'letters', text: 'C#' });
  });
});