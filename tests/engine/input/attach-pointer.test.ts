import { describe, expect, it, vi } from 'vitest';

import { attachPointer } from '../../../src/engine/input/attach-pointer';

describe('attachPointer', () => {
  it('sends normalized coordinates and detaches cleanly', () => {
    const handlers = new Map<string, (event: PointerEvent) => void>();
    const target = {
      getBoundingClientRect: () => ({ left: 0, top: 0, width: 200, height: 100 }),
      addEventListener: (type: string, fn: (event: PointerEvent) => void) => {
        handlers.set(type, fn);
      },
      removeEventListener: (type: string) => {
        handlers.delete(type);
      },
    } as unknown as HTMLElement;

    const onPointer = vi.fn();
    const { detach } = attachPointer(target, onPointer);
    handlers.get('pointermove')?.({ clientX: 150, clientY: 25 } as PointerEvent);
    expect(onPointer).toHaveBeenCalledWith(0.5, 0.5);

    detach();
    onPointer.mockClear();
    handlers.get('pointermove')?.({ clientX: 0, clientY: 0 } as PointerEvent);
    expect(onPointer).not.toHaveBeenCalled();
  });
});