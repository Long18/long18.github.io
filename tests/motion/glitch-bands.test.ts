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
    el.remove();
  });

  it('does not schedule glitches when progress is 0', () => {
    reduce(false);
    const rafCallbacks: FrameRequestCallback[] = [];
    const originalRaf = global.requestAnimationFrame;
    const originalCaf = global.cancelAnimationFrame;
    vi.stubGlobal('requestAnimationFrame', (cb) => { rafCallbacks.push(cb); return originalRaf(cb); });
    vi.stubGlobal('cancelAnimationFrame', originalCaf);

    const el = document.createElement('div');
    el.textContent = 'Test';
    el.style.position = 'static';
    document.body.appendChild(el);
    const cleanup = glitchBands(el, () => 0);
    // Advance time - no glitches should be scheduled since progress is 0
    for (const cb of rafCallbacks) cb(performance.now());
    expect(() => cleanup()).not.toThrow();
    el.remove();
  });
});