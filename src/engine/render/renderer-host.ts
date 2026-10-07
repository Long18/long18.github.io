import type { Camera, Scene } from 'three';
import { WebGLRenderer } from 'three';

import type { QualityTier } from '../core/quality/quality-manager';

import { pixelRatioFor } from './pixel-ratio';

export type RendererHostOptions = {
  canvas: HTMLCanvasElement;
  tier: QualityTier;
  onContextLost?: () => void;
  onContextRestored?: () => void;
  devicePixelRatio?: number;
  createRenderer?: (canvas: HTMLCanvasElement) => WebGLRenderer;
};

export type RendererHost = {
  renderer: WebGLRenderer;
  resize: () => void;
  setTier: (tier: QualityTier) => void;
  render: (scene: Scene, camera: Camera) => void;
  setRenderScale: (k: number) => void;
  dispose: () => void;
};

export function createRendererHost(options: RendererHostOptions): RendererHost {
  const {
    canvas,
    tier: initialTier,
    onContextLost,
    onContextRestored,
    devicePixelRatio = window.devicePixelRatio,
    createRenderer = (el) =>
      new WebGLRenderer({ canvas: el, antialias: false, alpha: true }),
  } = options;

  const renderer = createRenderer(canvas);
  let tier = initialTier;
  let scale = 1;
  let contextLost = false;

  const applyPixelRatio = (): void => {
    renderer.setPixelRatio(pixelRatioFor(devicePixelRatio, tier, scale));
  };

  const resize = (): void => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width > 0 && height > 0) {
      renderer.setSize(width, height, false);
    }
  };

  const onLost = (event: Event): void => {
    event.preventDefault();
    contextLost = true;
    onContextLost?.();
  };

  const onRestored = (): void => {
    contextLost = false;
    applyPixelRatio();
    resize();
    onContextRestored?.();
  };

  canvas.addEventListener('webglcontextlost', onLost);
  canvas.addEventListener('webglcontextrestored', onRestored);

  applyPixelRatio();
  resize();

  return {
    renderer,
    resize,
    setTier(next) {
      tier = next;
      applyPixelRatio();
    },
    render(scene, camera) {
      if (contextLost) return;
      renderer.render(scene, camera);
    },
    setRenderScale(k) {
      scale = k;
      applyPixelRatio();
    },
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      canvas.removeEventListener('webglcontextrestored', onRestored);
      renderer.dispose();
    },
  };
}