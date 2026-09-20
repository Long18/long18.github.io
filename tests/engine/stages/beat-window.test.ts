import { describe, expect, it } from 'vitest';

import { beatActive, beatWindow } from '../../../src/engine/stages/beat-window';

describe('beatWindow', () => {
  it('maps progress across the window', () => {
    expect(beatWindow(0.25, 0, 1)).toBe(0.25);
    expect(beatWindow(0.5, 0.25, 0.75)).toBe(0.5);
  });

  it('clamps below and above the window', () => {
    expect(beatWindow(0, 0.2, 0.8)).toBe(0);
    expect(beatWindow(1, 0.2, 0.8)).toBe(1);
  });

  it('treats a zero-length window as complete at the end', () => {
    expect(beatWindow(0.5, 0.3, 0.3)).toBe(1);
    expect(beatWindow(0.2, 0.3, 0.3)).toBe(0);
  });
});

describe('beatActive', () => {
  it('is true inside the inclusive range', () => {
    expect(beatActive(0.2, 0.1, 0.9)).toBe(true);
    expect(beatActive(0.1, 0.1, 0.9)).toBe(true);
    expect(beatActive(0.9, 0.1, 0.9)).toBe(true);
  });

  it('is false outside the range', () => {
    expect(beatActive(0.05, 0.1, 0.9)).toBe(false);
    expect(beatActive(0.95, 0.1, 0.9)).toBe(false);
  });
});