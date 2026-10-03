import type { QualitySignals } from './engine/core/quality/quality-manager';

export function readQualitySignals(): QualitySignals {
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
