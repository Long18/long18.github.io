import { describe, expect, it } from 'vitest';

import {
  STAGES,
  defaultHoldDurationMs,
  plainRouteIdSchema,
  stageContentSchema,
} from '../../src/content/stages';
import { plainRoutes } from '../../src/plain/routes';

describe('content stages', () => {
  it('parses every row through the schema', () => {
    for (const stage of STAGES) {
      expect(stageContentSchema.parse(stage)).toEqual(stage);
    }
  });

  it('uses unique ids', () => {
    const ids = STAGES.map((stage) => stage.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('keeps non-empty titles', () => {
    for (const stage of STAGES) {
      expect(stage.title.en.length).toBeGreaterThan(0);
      expect(stage.title.vi.length).toBeGreaterThan(0);
    }
  });

  it('uses only valid plain route ids when plainRoute is set', () => {
    const valid = new Set(plainRoutes.map((route) => route.id));
    for (const stage of STAGES) {
      if (stage.plainRoute === undefined) {
        continue;
      }
      plainRouteIdSchema.parse(stage.plainRoute);
      expect(valid.has(stage.plainRoute)).toBe(true);
    }
  });

  it('matches the six Port stage lengths and hold default', () => {
    expect(STAGES.map((s) => s.lengthVh)).toEqual([100, 175, 250, 225, 250, 100]);
    expect(defaultHoldDurationMs).toBe(1500);
    expect(STAGES[0].kind).toBe('gate');
    expect(STAGES[STAGES.length - 1].end).toBe('none');
  });
});