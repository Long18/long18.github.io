import './styles/tokens.css';
import { StrictMode, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import {
  resolveInitialQuality,
  type QualitySignals,
} from './engine/core/quality/quality-manager';
import { initClearCanvas } from './engine/render/clear-canvas';

function readQualitySignals(): QualitySignals {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return {
    deviceMemoryGb: nav.deviceMemory,
    hardwareConcurrency: nav.hardwareConcurrency,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)')
      .matches,
    saveData: nav.connection?.saveData,
  };
}

export function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }
    const { pixelRatioCap } = resolveInitialQuality(readQualitySignals());
    const pixelRatio = Math.min(window.devicePixelRatio, pixelRatioCap);
    return initClearCanvas({ canvas, pixelRatio });
  }, []);

  return <canvas ref={canvasRef} className="scene-canvas" />;
}

const root = document.getElementById('root');
if (root) {
  document.documentElement.style.height = '100%';
  document.body.style.margin = '0';
  document.body.style.height = '100%';
  root.style.height = '100%';

  const style = document.createElement('style');
  style.textContent = '.scene-canvas{display:block;width:100%;height:100%;}';
  document.head.append(style);

  createRoot(root).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}