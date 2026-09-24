import { SOUND_PREF_KEY } from './audio-config';

export type SoundPreference = 'on' | 'off';

export const readSoundPreference = (storage: Storage = localStorage): SoundPreference | null => {
  try {
    const raw = storage.getItem(SOUND_PREF_KEY);
    if (raw === 'on' || raw === 'off') return raw;
    return null;
  } catch {
    return null;
  }
};

export const writeSoundPreference = (value: SoundPreference, storage: Storage = localStorage): void => {
  try {
    storage.setItem(SOUND_PREF_KEY, value);
  } catch {
    /* storage unavailable */
  }
};

/** Default play after unlock unless the visitor previously chose off. */
export const soundPlaysAfterUnlock = (storage: Storage = localStorage): boolean => readSoundPreference(storage) !== 'off';