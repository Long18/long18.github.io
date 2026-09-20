import { describe, expect, it } from 'vitest';

import { triggeredVisibility } from '../../src/panels/triggered-visibility';

describe('triggeredVisibility', () => {
  const window = { start: 0.2, end: 0.8 };

  it('stays out below the window', () => {
    expect(triggeredVisibility(0.1, 'out', window.start, window.end)).toBe('out');
  });

  it('enters after crossing start', () => {
    expect(triggeredVisibility(0.21, 'out', window.start, window.end)).toBe('in');
  });

  it('does not flicker out at the inner edge while scrolling back', () => {
    let phase = triggeredVisibility(0.25, 'out', window.start, window.end);
    expect(phase).toBe('in');
    phase = triggeredVisibility(0.205, phase, window.start, window.end);
    expect(phase).toBe('in');
    phase = triggeredVisibility(0.05, phase, window.start, window.end);
    expect(phase).toBe('out');
  });

  it('leaves after passing end', () => {
    let phase = triggeredVisibility(0.5, 'out', window.start, window.end);
    phase = triggeredVisibility(0.81, phase, window.start, window.end);
    expect(phase).toBe('out');
  });
});