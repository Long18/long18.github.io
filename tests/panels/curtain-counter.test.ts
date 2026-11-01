import { describe, expect, it } from 'vitest';

import { curtainCounter } from '../../src/panels/curtain-counter';

describe('curtainCounter', () => {
  it('pads the stage number and the total to three digits', () => {
    expect(curtainCounter('1')).toBe('001 / 005');
    expect(curtainCounter('5')).toBe('005 / 005');
  });

  it('is empty for a stage id outside the scroll stages', () => {
    expect(curtainCounter('press-start')).toBe('');
  });
});
