import { create } from 'zustand';

import { Experience } from '../engine/core/experience';
import { resolveInitialQuality } from '../engine/core/quality/quality-manager';
import type { ExperienceSnapshot, Intent, QualityTier } from '../engine/core/snapshot';

const LOADED_KEY = 'portfolio.loaded:v1';

function readFastVisit(): boolean {
  try {
    if (sessionStorage.getItem(LOADED_KEY)) return true;
    const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    if (!nav || (nav.type !== 'reload' && nav.type !== 'back_forward')) return false;
    return nav.transferSize === 0 && nav.decodedBodySize > 0;
  } catch {
    return false;
  }
}

function markLoaded(): void {
  try {
    sessionStorage.setItem(LOADED_KEY, '1');
  } catch {
    /* private mode */
  }
}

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

function readNarrow(): boolean {
  return window.innerWidth < 768;
}

function readViewportHeight(): number {
  return Math.max(1, window.innerHeight);
}

/** A repeat visit or a cached reload: the loader screen is skipped, not just shortened. */
export const fastVisit = readFastVisit();

const engine = new Experience(bootTier(), {
  fastVisit,
  narrow: readNarrow(),
  viewportHeight: readViewportHeight(),
});

if (typeof window !== 'undefined') {
  const onResize = () => {
    engine.resize({ narrow: readNarrow(), viewportHeight: readViewportHeight() });
  };
  window.addEventListener('resize', onResize);
}

export const useExperienceStore = create<ExperienceState>((set) => ({
  snapshot: engine.snapshot(),
  locale: 'en',
  menuOpen: false,
  send: (intent) => {
    const wasLoading = useExperienceStore.getState().snapshot.phase === 'loading';
    engine.apply(intent);
    const snapshot = engine.snapshot();
    if (wasLoading && snapshot.phase !== 'loading') markLoaded();
    set({ snapshot });
  },
  setLocale: (locale) => set({ locale }),
  toggleMenu: () => set((state) => ({ menuOpen: !state.menuOpen })),
  closeMenu: () => set({ menuOpen: false }),
  step: (dtMs) => {
    const wasLoading = useExperienceStore.getState().snapshot.phase === 'loading';
    if (!engine.step(dtMs)) return;
    const snapshot = engine.snapshot();
    if (wasLoading && snapshot.phase !== 'loading') markLoaded();
    set({ snapshot });
  },
}));
