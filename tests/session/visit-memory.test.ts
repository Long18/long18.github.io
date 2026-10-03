import { describe, expect, it } from 'vitest';

import {
  readVisitMemory,
  VISIT_MEMORY_KEY,
  writeVisitMemory,
  type SessionStorageLike,
} from '../../src/session/visit-memory';

function memoryStorage(): SessionStorageLike & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      map.set(key, value);
    },
  };
}

describe('visit memory', () => {
  it('round-trips last stage and muted flag', () => {
    const storage = memoryStorage();
    writeVisitMemory(storage, { lastStage: 'player', muted: true });
    expect(storage.getItem(VISIT_MEMORY_KEY)).toBe(
      JSON.stringify({ lastStage: 'player', muted: true }),
    );
    expect(readVisitMemory(storage)).toEqual({
      lastStage: 'player',
      muted: true,
    });
  });

  it('returns null for missing, invalid, or partial JSON', () => {
    const storage = memoryStorage();
    expect(readVisitMemory(storage)).toBeNull();
    storage.setItem(VISIT_MEMORY_KEY, 'not-json');
    expect(readVisitMemory(storage)).toBeNull();
    storage.setItem(VISIT_MEMORY_KEY, JSON.stringify({ lastStage: 'player' }));
    expect(readVisitMemory(storage)).toBeNull();
    storage.setItem(VISIT_MEMORY_KEY, JSON.stringify({ muted: false }));
    expect(readVisitMemory(storage)).toBeNull();
  });

  it('ignores throwing storage', () => {
    const storage: SessionStorageLike = {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    expect(readVisitMemory(storage)).toBeNull();
    writeVisitMemory(storage, { lastStage: 'player', muted: false });
  });
});