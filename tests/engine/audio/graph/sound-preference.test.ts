import { describe, expect, it } from 'vitest';
import { SOUND_PREF_KEY } from '../../../../src/engine/audio/audio-config';
import { readSoundPreference, soundPlaysAfterUnlock, writeSoundPreference } from '../../../../src/engine/audio/sound-preference';

const storageStub = (): Storage => {
  const map = new Map<string, string>();
  return {
    get length() {
      return map.size;
    },
    clear: () => map.clear(),
    getItem: (k) => map.get(k) ?? null,
    key: (i) => [...map.keys()][i] ?? null,
    removeItem: (k) => {
      map.delete(k);
    },
    setItem: (k, v) => {
      map.set(k, v);
    },
  };
};

describe('sound preference', () => {
  it('reads and writes portfolio.sound', () => {
    const storage = storageStub();
    expect(readSoundPreference(storage)).toBeNull();
    expect(soundPlaysAfterUnlock(storage)).toBe(true);
    writeSoundPreference('off', storage);
    expect(storage.getItem(SOUND_PREF_KEY)).toBe('off');
    expect(readSoundPreference(storage)).toBe('off');
    expect(soundPlaysAfterUnlock(storage)).toBe(false);
    writeSoundPreference('on', storage);
    expect(readSoundPreference(storage)).toBe('on');
  });

  it('survives throwing storage', () => {
    const throwing: Storage = {
      get length() {
        return 0;
      },
      clear: () => {
        throw new Error('denied');
      },
      getItem: () => {
        throw new Error('denied');
      },
      key: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
    };
    expect(readSoundPreference(throwing)).toBeNull();
    expect(soundPlaysAfterUnlock(throwing)).toBe(true);
    writeSoundPreference('off', throwing);
  });
});