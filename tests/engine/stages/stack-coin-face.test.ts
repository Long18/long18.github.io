import { describe, expect, it } from 'vitest';

import { resolveSkillCoinFace } from '../../../src/engine/stages/stack/skill-icons';

describe('stack coin faces', () => {
  it('uses a Simple Icon for named tools and two letters otherwise', () => {
    expect(resolveSkillCoinFace({ name: 'Unity', icon: null, mark: null }).kind).toBe('icon');
    expect(resolveSkillCoinFace({ name: 'C#', icon: null, mark: null })).toEqual({
      kind: 'letters',
      text: 'C#',
    });
    expect(resolveSkillCoinFace({ name: 'Java', icon: null, mark: null })).toEqual({
      kind: 'letters',
      text: 'Ja',
    });
    expect(resolveSkillCoinFace({ name: 'vIbEcOdE', icon: null, mark: null })).toEqual({
      kind: 'letters',
      text: 'vI',
    });
  });
});
