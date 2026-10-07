import { useEffect, useRef } from 'react';

import { mountPortScene } from '../engine/render/mount-port-scene';
import { useExperienceStore } from '../store/experience-store';

export function SceneCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const mounted = mountPortScene(
      canvas,
      () => useExperienceStore.getState().snapshot,
      () => useExperienceStore.getState().send({ type: 'sceneReady' }),
      (intent) => useExperienceStore.getState().send(intent),
    );
    return () => mounted.stop();
  }, []);

  return <canvas ref={ref} className="scene-canvas" role="application" aria-hidden="true" />;
}
