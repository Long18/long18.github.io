import { afterEach, describe, expect, it, vi } from 'vitest';
import { glitchBands } from '../../src/motion/glitch-bands';

function reduce(on: boolean): void {
  vi.stubGlobal('matchMedia', () => ({ matches: on }));
}

afterEach(() => vi.unstubAllGlobals());

describe('glitchBands', () => {
  it('returns no-op cleanup under reduced motion', () => {
    reduce(true);
    const el = document.createElement('div');
    el.textContent = 'Test';
    document.body.appendChild(el);
    const cleanup = glitchBands(el, () => 0.5);
    expect(typeof cleanup).toBe('function');
    expect(() => cleanup()).not.toThrow();
    el.remove();
  });

  it('creates band elements and returns cleanup under normal motion', () => {
    reduce(false);
    // Mock requestAnimationFrame to not actually loop
    let rafId = 0;
    const rafCallbacks = new Map<number, FrameRequestCallback>();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafId += 1;
      rafCallbacks.set(rafId, cb);
      return rafId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { rafCallbacks.delete(id); });

    const el = document.createElement('div');
    el.textContent = 'Test Title';
    el.style.position = 'static';
    document.body.appendChild(el);
    const cleanup = glitchBands(el, () => 0.5, { bands: 3 });
    expect(typeof cleanup).toBe('function');
    // Check that band elements were created
    const bands = el.querySelectorAll('.glitch-band');
    expect(bands.length).toBe(3);
    expect(() => cleanup()).not.toThrow();
    // Verify RAF was cancelled
    expect(rafCallbacks.size).toBe(0);
    el.remove();
  });

  it('cleans up RAF loop when progress stays 0', () => {
    reduce(false);
    let rafId = 0;
    const rafCallbacks = new Map<number, FrameRequestCallback>();
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => {
      rafId += 1;
      rafCallbacks.set(rafId, cb);
      return rafId;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => { rafCallbacks.delete(id); });

    const el = document.createElement('div');
    el.textContent = 'Test';
    el.style.position = 'static';
    document.body.appendChild(el);
    const cleanup = glitchBands(el, () => 0);
    // Call cleanup immediately - should cancel the RAF loop
    expect(() => cleanup()).not.toThrow();
    expect(rafCallbacks.size).toBe(0);
    el.remove();
  });
});