import { describe, expect, it } from 'vitest';

import { stageTiers } from '../../../src/engine/world/zero/zero-text-tiers';

describe('stageTiers', () => {
  it('takes the words wrapped in stars as the key word and drops the stars', () => {
    expect(stageTiers('I build *games*')).toEqual({ before: 'I build', key: 'games', after: '' });
    expect(stageTiers('and the *systems* under them')).toEqual({ before: 'and the', key: 'systems', after: 'under them' });
  });

  it('picks the longest capitalised word when nothing is marked', () => {
    expect(stageTiers('Game Engineer in Ho Chi Minh City.')).toEqual({ before: 'Game', key: 'Engineer', after: 'in Ho Chi Minh City.' });
    expect(stageTiers("That's Bullsh*t")).toEqual({ before: "That's", key: 'Bullsh*t', after: '' });
  });

  it('falls back to the longest word, then keeps one-word lines whole', () => {
    expect(stageTiers('whatever ships here.')).toEqual({ before: '', key: 'whatever', after: 'ships here.' });
    expect(stageTiers('Shipped')).toEqual({ before: '', key: 'Shipped', after: '' });
    expect(stageTiers('I build games')).toEqual({ before: 'I build', key: 'games', after: '' });
  });

  it('counts Vietnamese letters and ignores punctuation when measuring', () => {
    expect(stageTiers('Mới nhất mình đang làm.')).toEqual({ before: '', key: 'Mới', after: 'nhất mình đang làm.' });
    expect(stageTiers('Game, web, tool.').key).toBe('Game,');
  });
});
