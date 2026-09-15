import { describe, expect, it } from 'vitest';
import { z } from 'zod';

import {
  setValueAtPath,
  zodErrorsByPath,
} from '../../../src/admin/kit/zod-form-errors';

describe('zodErrorsByPath', () => {
  it('maps zod issues to dotted paths', () => {
    const schema = z.object({
      title: z.object({ en: z.string().min(1) }),
    });
    const result = schema.safeParse({ title: { en: '' } });
    expect(result.success).toBe(false);
    if (result.success) return;
    const errors = zodErrorsByPath(result.error);
    expect(errors['title.en']).toBeTruthy();
  });
});

describe('setValueAtPath', () => {
  it('updates nested fields immutably', () => {
    const base = { title: { en: 'a', vi: 'b' }, n: 1 };
    const next = setValueAtPath(base, 'title.en', 'z');
    expect(next.title.en).toBe('z');
    expect(base.title.en).toBe('a');
  });
});