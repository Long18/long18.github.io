/** UI sound definitions — filenames under public/assets/zero/audio/ */
export const UI_SOUNDS = {
  /** Gate circle accept — the "loader" chime when gate completes */
  gateChime: 'fx_loader',
  /** Hold complete — distinct from the looping hold-button sound */
  holdComplete: 'fx_hold-button',
  /** Button/tap click — generic UI interaction */
  buttonClick: 'fx_click',
  /** Stage transition whoosh */
  transition: 'fx_whoosh',
} as const;

export type UISoundKey = keyof typeof UI_SOUNDS;

/** Volume presets for each UI sound (0..1) */
export const UI_SOUND_VOLUMES: Record<UISoundKey, number> = {
  gateChime: 0.8,
  holdComplete: 0.75,
  buttonClick: 0.5,
  transition: 0.7,
};

/** Optional playback rate overrides (1 = normal) */
export const UI_SOUND_RATES: Record<UISoundKey, number> = {
  gateChime: 1,
  holdComplete: 1,
  buttonClick: 1,
  transition: 1,
};