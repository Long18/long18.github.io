import {
  BED_LEVELS,
  DRAWING_LOOP_LEVEL_MAX,
  HOLD_SWEEP_LEVEL,
} from './voice-levels';

export type SoundKind = 'ambient' | 'effect';

export type SoundTableEntry = {
  id: string;
  source: 'synth';
  kind: SoundKind;
  loop: boolean;
  level: number;
  fadeIn: number;
  fadeOut: number;
  preload: boolean;
};

export const SOUND_TABLE: Record<string, SoundTableEntry> = {
  gate: {
    id: 'gate',
    source: 'synth',
    kind: 'ambient',
    loop: true,
    level: BED_LEVELS.gate,
    fadeIn: 2,
    fadeOut: 1.5,
    preload: false,
  },
  s1: {
    id: 's1',
    source: 'synth',
    kind: 'ambient',
    loop: true,
    level: BED_LEVELS.s1,
    fadeIn: 2,
    fadeOut: 1.5,
    preload: false,
  },
  s23: {
    id: 's23',
    source: 'synth',
    kind: 'ambient',
    loop: true,
    level: BED_LEVELS.s23,
    fadeIn: 2,
    fadeOut: 1.5,
    preload: false,
  },
  s45: {
    id: 's45',
    source: 'synth',
    kind: 'ambient',
    loop: true,
    level: BED_LEVELS.s45,
    fadeIn: 2,
    fadeOut: 1.5,
    preload: false,
  },
  s5: {
    id: 's5',
    source: 'synth',
    kind: 'ambient',
    loop: true,
    level: BED_LEVELS.s5,
    fadeIn: 2,
    fadeOut: 1.5,
    preload: false,
  },
  'drawing-loop': {
    id: 'drawing-loop',
    source: 'synth',
    kind: 'effect',
    loop: true,
    level: DRAWING_LOOP_LEVEL_MAX,
    fadeIn: 0,
    fadeOut: 0.25,
    preload: false,
  },
  'hold-sweep': {
    id: 'hold-sweep',
    source: 'synth',
    kind: 'effect',
    loop: false,
    level: HOLD_SWEEP_LEVEL,
    fadeIn: 0.04,
    fadeOut: 0.1,
    preload: false,
  },
  loader: { id: 'loader', source: 'synth', kind: 'effect', loop: false, level: 0.8, fadeIn: 0.01, fadeOut: 0.45, preload: false },
  tick: { id: 'tick', source: 'synth', kind: 'effect', loop: false, level: 0.35, fadeIn: 0.005, fadeOut: 0.12, preload: false },
  coin: { id: 'coin', source: 'synth', kind: 'effect', loop: false, level: 0.3, fadeIn: 0.004, fadeOut: 0.09, preload: false },
  glass: { id: 'glass', source: 'synth', kind: 'effect', loop: false, level: 0.85, fadeIn: 0.004, fadeOut: 0.45, preload: false },
  tunnel: { id: 'tunnel', source: 'synth', kind: 'effect', loop: false, level: 1, fadeIn: 0.8, fadeOut: 0.45, preload: false },
  click: { id: 'click', source: 'synth', kind: 'effect', loop: false, level: 0.25, fadeIn: 0.002, fadeOut: 0.03, preload: false },
  whoosh: { id: 'whoosh', source: 'synth', kind: 'effect', loop: false, level: 0.6, fadeIn: 0.08, fadeOut: 0.25, preload: false },
};