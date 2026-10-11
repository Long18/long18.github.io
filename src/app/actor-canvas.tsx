import { useEffect, useRef } from 'react';

import type { ActorLayer } from '../engine/actors/actor-layer';
import type { QualityTier } from '../engine/core/snapshot';

/** Transparent `three` canvas over the stage host; the layer chunk loads after first paint. No WebGL: nothing is drawn. */
export function ActorCanvas({ tier, onLayer }: { tier: QualityTier; onLayer: (layer: ActorLayer | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let layer: ActorLayer | null = null;
    let cancelled = false;
    const paint = requestAnimationFrame(() => {
      import('../engine/actors/actor-layer')
        .then(({ createActorLayer }) => {
          if (cancelled) return;
          layer = createActorLayer(canvas, { tier });
          onLayer(layer);
        })
        .catch(() => {
          // No WebGL or the chunk failed: the DOM stage stays readable without actors.
        });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(paint);
      onLayer(null);
      layer?.stop();
    };
  }, [tier, onLayer]);

  return <canvas ref={ref} className="actor-canvas" aria-hidden="true" />;
}
