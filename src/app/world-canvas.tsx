import { useEffect, useRef } from 'react';

import { trackEvent } from '../analytics/track';
import { loadSnapshot } from '../content/snapshot/load-snapshot';
import type { WorldLayer } from '@long18/engine-world/world-layer';
import { useExperienceStore } from '../store/experience-store';
import type { QualityTier } from '../engine/core/snapshot';

/** Paper world canvas under the DOM stages; the world chunk is requested at mount. */
export function WorldCanvas({ tier, onLayer }: { tier: QualityTier; onLayer: (layer: WorldLayer | null) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let layer: WorldLayer | null = null;
    let cancelled = false;
    const onContextLost = () =>
      trackEvent({ event_name: 'webgl_context_lost', event_category: 'experience', properties: { tier } });
    canvas.addEventListener('webglcontextlost', onContextLost);
    import('@long18/engine-world/world-layer')
      .then(({ createWorldLayer }) => {
        if (cancelled) return;
        const snapshot = loadSnapshot(useExperienceStore.getState().locale);
        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const made = createWorldLayer(canvas, { tier, sets: { snapshot, reducedMotion } });
        layer = made;
        const draw = made.frame.bind(made);
        let marked = false;
        made.frame = (...args) => {
          draw(...args);
          if (!marked) {
            marked = true;
            canvas.dataset.drawn = 'true';
          }
        };
        made.prewarm('press-start');
        onLayer(made);
      })
      .catch(() => {
        // No WebGL: DOM stages stay readable without the world.
      });
    return () => {
      cancelled = true;
      canvas.removeEventListener('webglcontextlost', onContextLost);
      onLayer(null);
      layer?.stop();
    };
  }, [tier, onLayer]);

  return <canvas ref={ref} className="world-canvas" aria-hidden="true" />;
}