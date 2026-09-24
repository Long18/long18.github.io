import { describe, expect, it, vi } from 'vitest';
import { attachVisibilityAudio } from '../../../../src/engine/audio/visibility-audio';

describe('attachVisibilityAudio', () => {
  it('suspend on hidden and resume on visible', () => {
    const suspend = vi.fn(() => Promise.resolve());
    const resume = vi.fn(() => Promise.resolve());
    let hidden = false;
    const listeners = new Map<string, () => void>();
    const doc = {
      get hidden() {
        return hidden;
      },
      addEventListener: (type: string, fn: EventListener) => {
        listeners.set(type, fn as () => void);
      },
      removeEventListener: (type: string) => {
        listeners.delete(type);
      },
    } as Pick<Document, 'hidden' | 'addEventListener' | 'removeEventListener'>;
    const detach = attachVisibilityAudio({ suspend, resume }, doc);
    const onChange = listeners.get('visibilitychange')!;
    hidden = true;
    onChange();
    expect(suspend).toHaveBeenCalledTimes(1);
    hidden = false;
    onChange();
    expect(resume).toHaveBeenCalledTimes(1);
    detach();
    expect(listeners.has('visibilitychange')).toBe(false);
  });
});