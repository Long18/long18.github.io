import { useEffect, useRef } from 'react';

import { paintStage } from '../engine/render/paint-stage';
import { useExperienceStore } from '../store/experience-store';

export function SceneCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);
  const stageId = useExperienceStore((state) => state.snapshot.stageId);
  const localProgress = useExperienceStore((state) => state.snapshot.localProgress);
  const sceneTone = useExperienceStore((state) => state.snapshot.sceneTone);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const paint = () => paintStage(canvas, { stageId, localProgress, sceneTone });
    paint();
    window.addEventListener('resize', paint);
    return () => window.removeEventListener('resize', paint);
  }, [stageId, localProgress, sceneTone]);

  return <canvas ref={ref} className="scene-canvas" aria-hidden="true" />;
}
