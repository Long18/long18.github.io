import { useEffect, useRef } from 'react';

import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { WorldLayer } from '../engine/world/world-layer';
import { useExperienceStore } from '../store/experience-store';
import type { QualityTier } from '../engine/core/snapshot';

/** Paper world canvas under the DOM stages; the world chunk loads after first paint. */
export function WorldCanvas({ tier, onLayer }: { tier: QualityTier; onLayer: (layer: WorldLayer | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let layer: WorldLayer | null = null;
    let cancelled = false;
    const paint = requestAnimationFrame(() => {
      import('../engine/world/world-layer')
        .then(({ createWorldLayer }) => {
          if (cancelled) return;
          const snapshot = loadSnapshot(useExperienceStore.getState().locale);
          const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          layer = createWorldLayer(canvas, { tier, sets: { snapshot, reducedMotion } });
          const draw = layer.frame.bind(layer);
          let marked = false;
          layer.frame = (...args) => {
            draw(...args);
            if (!marked) {
              marked = true;
              canvas.dataset.drawn = 'true';
            }
          };
          layer.prewarm('press-start');
          onLayer(layer);
        })
        .catch(() => {
          // No WebGL: DOM stages stay readable without the world.
        });
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(paint);
      onLayer(null);
      layer?.stop();
    };
  }, [tier, onLayer]);

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}