import { useRef, type PointerEvent as ReactPointerEvent } from 'react';

import type { EngineStore } from '../../store/engine-store';
import { normalizeGateSample } from './draw-normalize';

export type HudGateDrawProps = {
  store: EngineStore;
};

export function HudGateDraw({ store }: HudGateDrawProps) {
  const rootRef = useRef<HTMLDivElement>(null);

  const sendSample = (event: ReactPointerEvent<HTMLDivElement>) => {
    const el = rootRef.current;
    if (!el) return;
    const { x, y } = normalizeGateSample(
      event.clientX,
      event.clientY,
      el.getBoundingClientRect(),
    );
    store.dispatch({
      type: 'strokeSample',
      x,
      y,
      t: event.timeStamp / 1000,
    });
  };

  return (
    <div
      ref={rootRef}
      className="absolute -inset-[60%] z-0 touch-none select-none rounded-full"
      aria-hidden="true"
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        sendSample(event);
      }}
      onPointerMove={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        sendSample(event);
      }}
      onPointerUp={(event) => {
        if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
        event.currentTarget.releasePointerCapture(event.pointerId);
        store.dispatch({ type: 'strokeEnd' });
      }}
      onPointerCancel={(event) => {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
        store.dispatch({ type: 'strokeEnd' });
      }}
    />
  );
}