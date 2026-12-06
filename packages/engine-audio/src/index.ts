/** Audio engine exports. */

export { createAudioGraph, type AudioGraph } from './audio-graph';
export { createAudioDirector, type AudioDirector } from './audio-director';
export { createDucking, type DuckingController, type DuckingConfig, DEFAULT_DUCKING_CONFIG } from './ducking';
export { createReducedMotionAudio, type ReducedMotionAudio } from './reduced-motion';
export { createZeroSound } from './zero-sound';
export { createStageBed, bedFrequency } from './stage-bed';
export { getStageBed, type StageBed, type BedLayer, BED_STAGE_IDS } from './beds';
export { createGateAudio, type GateAudio, type GateAudioConfig, DEFAULT_GATE_AUDIO_CONFIG } from './gate-audio';
export { createOneShotPool, type OneShotPool, createOneShotIntentHandler, type OneShotIntent } from './one-shots';
export { createLoaderChime, type LoaderChime } from './loader-chime';
export { BEDS, dragLevel, holdRate, moneyBurnVolume } from './zero-sound-levels';
export { UI_SOUNDS, UI_SOUND_VOLUMES, UI_SOUND_RATES, type UISoundKey } from './sounds';
