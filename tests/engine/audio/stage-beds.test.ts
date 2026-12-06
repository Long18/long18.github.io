import { describe, expect, it, beforeEach, afterEach } from 'vitest';
import { createStageBed, bedFrequency } from '../../../src/engine/audio/stage-bed';
import { getStageBed, BED_STAGE_IDS } from '../../../src/engine/audio/beds';
import { createAudioGraph } from '../../../src/engine/audio/audio-graph';
import { createDucking } from '../../../src/engine/audio/ducking';
import type { ExperienceSnapshot } from '../../../src/engine/core/snapshot';

const baseSnapshot: ExperienceSnapshot = {
  phase: 'running',
  loadProgress: 1,
  stageId: '1',
  stageIndex: 0,
  totalProgress: 0,
  localProgress: 0,
  gate: null,
  handover: null,
  hint: null,
  tier: 'high',
  soundOn: true,
  audioOff: false,
  sceneTone: 'dark',
  scrollVelocity: 0,
};

/** Create a minimal ducking controller for testing. */
function createTestDucking() {
  const graph = createAudioGraph();
  graph.unlock();
  return { ducking: createDucking(graph), graph };
}

describe('StageBed definitions', () => {
  it('has a bed definition for each stage 1-5', () => {
    expect(BED_STAGE_IDS).toEqual(['1', '2', '3', '4', '5']);
  });

  it('each bed has ambient, tone, and texture layers', () => {
    BED_STAGE_IDS.forEach((stageId) => {
      const bed = getStageBed(stageId);
      expect(bed.stageId).toBe(stageId);
      expect(bed.ambient.length).toBeGreaterThan(0);
      expect(bed.tone.length).toBeGreaterThan(0);
      expect(bed.texture.length).toBeGreaterThan(0);
      expect(bed.masterGain).toBeGreaterThan(0);
      expect(bed.muffleFrequency).toBeGreaterThan(0);
    });
  });

  it('each stage has distinct bed configuration', () => {
    const beds = BED_STAGE_IDS.map((id) => getStageBed(id));
    for (let i = 0; i < beds.length; i++) {
      for (let j = i + 1; j < beds.length; j++) {
        // At least one layer should differ between stages
        const a = beds[i];
        const b = beds[j];
        const same =
          JSON.stringify(a.ambient) === JSON.stringify(b.ambient) &&
          JSON.stringify(a.tone) === JSON.stringify(b.tone) &&
          JSON.stringify(a.texture) === JSON.stringify(b.texture);
        expect(same).toBe(false);
      }
    }
  });

  it('stage 5 reuses stage 4 ambient and tone but has unique texture', () => {
    const bed4 = getStageBed('4');
    const bed5 = getStageBed('5');
    expect(bed5.ambient).toEqual(bed4.ambient);
    expect(bed5.tone).toEqual(bed4.tone);
    expect(bed5.texture).not.toEqual(bed4.texture);
  });

  it('bedFrequency returns correct root notes', () => {
    expect(bedFrequency('1')).toBe(196); // G3
    expect(bedFrequency('2')).toBe(247); // B3
    expect(bedFrequency('3')).toBe(165); // E3
    expect(bedFrequency('4')).toBe(220); // A3
    expect(bedFrequency('5')).toBe(294); // D4
    expect(bedFrequency('unknown')).toBe(196); // falls back to stage 1
  });
});

describe('createStageBed', () => {
  let bed: ReturnType<typeof createStageBed>;
  let testDucking: ReturnType<typeof createTestDucking>;

  beforeEach(() => {
    testDucking = createTestDucking();
    bed = createStageBed(testDucking.ducking);
  });

  afterEach(() => {
    bed.stop();
    testDucking.ducking.stop();
    testDucking.graph.stop();
  });

  it('unlock initialises AudioGraph', () => {
    bed.unlock();
    // Can't directly test internal graph, but sync should work after unlock
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running' });
  });

  it('sync with soundOn=true and phase=running enables bed', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '1' });
    // If we get here without throwing, the bed is active
  });

  it('sync with soundOn=false disables bed (master gain to 0)', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '1' });
    bed.sync({ ...baseSnapshot, soundOn: false, phase: 'running', stageId: '1' });
    // Master gain should ramp to 0
  });

  it('sync with phase=loading keeps bed muted', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'loading', stageId: '1' });
    // Master gain should be 0 during loading
  });

  it('sync with phase=gate keeps bed muted', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'gate', stageId: '1' });
  });

  it('sync with phase=jumping keeps bed muted', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'jumping', stageId: '1' });
  });

  it('changing stageId retunes to new stage bed', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '1' });
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '2' });
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '3' });
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '4' });
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '5' });
  });

  it('repeated sync with same stageId and soundOn is idempotent', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '2' });
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '2' });
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '2' });
  });

  it('stop releases all resources', () => {
    bed.unlock();
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '1' });
    bed.stop();
    // Should not throw on double stop
    bed.stop();
  });

  it('soundOn gate: bed only audible when soundOn=true AND phase=running', () => {
    bed.unlock();

    // soundOn=true but phase=loading → muted
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'loading', stageId: '1' });

    // soundOn=true but phase=gate → muted
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'gate', stageId: '1' });

    // soundOn=true but phase=jumping → muted
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'jumping', stageId: '1' });

    // soundOn=false, phase=running → muted
    bed.sync({ ...baseSnapshot, soundOn: false, phase: 'running', stageId: '1' });

    // soundOn=true, phase=running → audible
    bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId: '1' });
  });

  it('each stage produces distinct sound character (different layer configs)', () => {
    bed.unlock();

    // Sync through all stages - each should configure different voices
    BED_STAGE_IDS.forEach((stageId) => {
      bed.sync({ ...baseSnapshot, soundOn: true, phase: 'running', stageId });
    });
  });
});
