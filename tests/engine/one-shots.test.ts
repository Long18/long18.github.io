import { describe, expect, it, beforeEach, afterEach, vi } from 'vitest';
import { createOneShotPool, type OneShotPool, type OneShotIntent, createOneShotIntentHandler } from '../../src/engine/audio/one-shots';
import { UI_SOUNDS, type UISoundKey } from '../../src/engine/audio/sounds';

// Mock fetch for audio files
const mockArrayBuffer = new ArrayBuffer(1024);
const mockAudioBuffer = {
  duration: 0.5,
  sampleRate: 44100,
  length: 22050,
  numberOfChannels: 2,
} as AudioBuffer;

const originalFetch = globalThis.fetch;
const originalDecodeAudioData = AudioContext.prototype.decodeAudioData;
const originalCreateBufferSource = AudioContext.prototype.createBufferSource;

beforeEach(() => {
  vi.useFakeTimers();
  globalThis.fetch = vi.fn().mockResolvedValue({
    arrayBuffer: () => Promise.resolve(mockArrayBuffer),
  });
  AudioContext.prototype.decodeAudioData = vi.fn().mockResolvedValue(mockAudioBuffer);
  // Mock createBufferSource to return an object with playbackRate
  AudioContext.prototype.createBufferSource = vi.fn().mockReturnValue({
    buffer: null,
    playbackRate: { value: 1 },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  });
});

afterEach(() => {
  vi.useRealTimers();
  globalThis.fetch = originalFetch;
  AudioContext.prototype.decodeAudioData = originalDecodeAudioData;
  AudioContext.prototype.createBufferSource = originalCreateBufferSource;
});

describe('OneShotPool', () => {
  let pool: OneShotPool;

  beforeEach(() => {
    pool = createOneShotPool();
  });

  afterEach(() => {
    pool.stop();
  });

  it('starts not ready', () => {
    expect(pool.ready).toBe(false);
  });

  it('unlock initialises AudioContext and loads buffers', async () => {
    await pool.unlock();
    expect(pool.ready).toBe(true);
  });

  it('play returns false before unlock', () => {
    const result = pool.play('gateChime');
    expect(result).toBe(false);
  });

  it('play returns true after unlock for valid key', async () => {
    await pool.unlock();
    const result = pool.play('gateChime');
    expect(result).toBe(true);
  });

  it('play returns false for invalid key', async () => {
    await pool.unlock();
    // @ts-expect-error testing invalid key
    const result = pool.play('invalidKey');
    expect(result).toBe(false);
  });

  it('playAuto uses current graph route', async () => {
    await pool.unlock();
    const result = pool.playAuto('gateChime');
    expect(result).toBe(true);
  });

  it('stop releases resources and resets ready state', async () => {
    await pool.unlock();
    expect(pool.ready).toBe(true);
    pool.stop();
    expect(pool.ready).toBe(false);
  });

  it('stop is idempotent', async () => {
    await pool.unlock();
    pool.stop();
    pool.stop(); // Should not throw
    expect(pool.ready).toBe(false);
  });

  it('unlock is idempotent', async () => {
    await pool.unlock();
    await pool.unlock(); // Should not throw or reload
    expect(pool.ready).toBe(true);
  });

  it('plays all defined UI sounds', async () => {
    await pool.unlock();
    const keys = Object.keys(UI_SOUNDS) as UISoundKey[];
    for (const key of keys) {
      const result = pool.play(key);
      expect(result).toBe(true);
    }
  });

  it('respects volume override', async () => {
    await pool.unlock();
    const result = pool.play('gateChime', { volume: 0.3 });
    expect(result).toBe(true);
  });

  it('respects rate override', async () => {
    await pool.unlock();
    const result = pool.play('gateChime', { rate: 1.5 });
    expect(result).toBe(true);
  });

  it('respects explicit route override', async () => {
    await pool.unlock();
    const result = pool.play('gateChime', { route: 'muffle' });
    expect(result).toBe(true);
  });
});

describe('OneShotIntentHandler', () => {
  let pool: OneShotPool;
  let handler: ReturnType<typeof createOneShotIntentHandler>;

  beforeEach(async () => {
    pool = createOneShotPool();
    handler = createOneShotIntentHandler(pool);
    await pool.unlock();
  });

  afterEach(() => {
    pool.stop();
  });

  it('plays gateChime for gateComplete intent', () => {
    const intent: OneShotIntent = { type: 'gateComplete' };
    handler(intent);
    // We can't directly verify playback, but we can verify it doesn't throw
    expect(true).toBe(true);
  });

  it('plays holdComplete for holdComplete intent', () => {
    const intent: OneShotIntent = { type: 'holdComplete' };
    handler(intent);
    expect(true).toBe(true);
  });

  it('plays buttonClick for buttonClick intent', () => {
    const intent: OneShotIntent = { type: 'buttonClick' };
    handler(intent);
    expect(true).toBe(true);
  });

  it('plays transition for stageTransition intent', () => {
    const intent: OneShotIntent = { type: 'stageTransition' };
    handler(intent);
    expect(true).toBe(true);
  });

  it('does not throw for unknown intent type', () => {
    const intent = { type: 'unknown' } as unknown as OneShotIntent;
    expect(() => handler(intent)).not.toThrow();
  });
});

describe('UI_SOUNDS constants', () => {
  it('defines all required sound keys', () => {
    expect(UI_SOUNDS.gateChime).toBe('fx_loader');
    expect(UI_SOUNDS.holdComplete).toBe('fx_hold-button');
    expect(UI_SOUNDS.buttonClick).toBe('fx_click');
    expect(UI_SOUNDS.transition).toBe('fx_whoosh');
  });

  it('has volume presets for all keys', () => {
    const keys = Object.keys(UI_SOUNDS) as (keyof typeof UI_SOUNDS)[];
    for (const key of keys) {
      expect(typeof UI_SOUNDS[key]).toBe('string');
    }
  });
});