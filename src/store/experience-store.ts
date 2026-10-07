import { create } from 'zustand';

import { Experience } from '../engine/core/experience';
import { resolveInitialQuality } from '../engine/core/quality/quality-manager';
import type { ExperienceSnapshot, Intent, QualityTier } from '../engine/core/snapshot';

export type Locale = 'en' | 'vi';

type ExperienceState = {
  snapshot: ExperienceSnapshot;
  locale: Locale;
  menuOpen: boolean;
  send: (intent: Intent) => void;
  setLocale: (locale: Locale) => void;
  toggleMenu: () => void;
  closeMenu: () => void;
  step: (dtMs: number) => void;
};

function bootTier(): QualityTier {
  if (window.innerWidth < 768) return 'low';
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return resolveInitialQuality({
    deviceMemoryGb: nav.deviceMemory,
    hardwareConcurrency: navigator.hardwareConcurrency,
    prefersReducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    saveData: nav.connection?.saveData,
  }).tier;
}

const engine = new Experience(bootTier(), true);

export const useExperienceStore = create<ExperienceState>((set) => ({
  snapshot: engine.snapshot(),
  locale: 'en',
  menuOpen: false,
  send: (intent) => {
    engine.apply(intent);
    set({ snapshot: engine.snapshot() });
  },
  setLocale: (locale) => set({ locale }),
  toggleMenu: () => set((state) => ({ menuOpen: !state.menuOpen })),
  closeMenu: () => set({ menuOpen: false }),
  step: (dtMs) => {
    if (engine.step(dtMs)) set({ snapshot: engine.snapshot() });
  },
}));
