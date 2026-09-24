import { describe, expect, it, vi } from 'vitest';
import { attachAudioUnlock } from '../../../../src/engine/audio/audio-unlock';

describe('attachAudioUnlock', () => {
  it('calls unlock once on first gesture then detaches', () => {
    const unlock = vi.fn();
    const add = vi.fn();
    const remove = vi.fn();
    const target = { addEventListener: add, removeEventListener: remove } as unknown as EventTarget;
    attachAudioUnlock(target, { unlock });
    expect(add).toHaveBeenCalledTimes(3);
    const handler = add.mock.calls[0][1] as EventListener;
    handler(new Event('pointerdown'));
    expect(unlock).toHaveBeenCalledTimes(1);
    handler(new Event('pointerdown'));
    expect(unlock).toHaveBeenCalledTimes(1);
    expect(remove).toHaveBeenCalledTimes(3);
  });
});